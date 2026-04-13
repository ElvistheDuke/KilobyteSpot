"use server";

import { connectDB } from "@/lib/db/mongoose";
import { Post, IBlock } from "@/lib/db/models/Post";
import { User } from "@/lib/db/models/User";
import { Tag } from "@/lib/db/models/Tag";
import { Reaction } from "@/lib/db/models/Reaction";
import { Comment } from "@/lib/db/models/Comment";
import { auth } from "@/auth";
import { slugify, estimateReadingTime } from "@/lib/utils";
import { FeedPost, FullPost } from "@/types";
import mongoose from "mongoose";

const PAGE_SIZE = 12;

export async function getFeed(
  page = 1,
  tag?: string
): Promise<{ posts: FeedPost[]; hasMore: boolean }> {
  await connectDB();

  const filter: Record<string, unknown> = { status: "published" };
  if (tag) filter.tags = tag;

  const skip = (page - 1) * PAGE_SIZE;

  const posts = await Post.find(filter)
    .sort({ publishedAt: -1 })
    .skip(skip)
    .limit(PAGE_SIZE + 1)
    .lean();

  const hasMore = posts.length > PAGE_SIZE;
  const pagePosts = posts.slice(0, PAGE_SIZE);

  // Batch fetch author data
  const authorIds = [...new Set(pagePosts.map((p) => p.authorId.toString()))];
  const authors = await User.find({
    _id: { $in: authorIds.map((id) => new mongoose.Types.ObjectId(id)) },
  })
    .select("name username image level")
    .lean();

  const authorMap = Object.fromEntries(authors.map((a) => [a._id.toString(), a]));

  // Batch fetch reaction + comment counts
  const postIds = pagePosts.map((p) => p._id);
  const reactionCounts = await Reaction.aggregate([
    { $match: { postId: { $in: postIds } } },
    { $group: { _id: "$postId", count: { $sum: 1 } } },
  ]);
  const commentCounts = await Comment.aggregate([
    { $match: { postId: { $in: postIds }, parentId: null } },
    { $group: { _id: "$postId", count: { $sum: 1 } } },
  ]);

  const reactionMap = Object.fromEntries(
    reactionCounts.map((r) => [r._id.toString(), r.count])
  );
  const commentMap = Object.fromEntries(
    commentCounts.map((c) => [c._id.toString(), c.count])
  );

  return {
    posts: pagePosts.map((p) => {
      const author = authorMap[p.authorId.toString()];
      return {
        _id: p._id.toString(),
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        coverImage: p.coverImage,
        tags: p.tags,
        readingTime: p.readingTime,
        xpReward: p.xpReward,
        viewCount: p.viewCount,
        publishedAt: p.publishedAt?.toISOString() ?? p.createdAt.toISOString(),
        author: author
          ? {
              _id: author._id.toString(),
              name: author.name,
              username: author.username,
              image: author.image,
              level: author.level,
            }
          : { _id: "", name: "Admin", username: "admin", level: 1 },
        reactionCount: reactionMap[p._id.toString()] ?? 0,
        commentCount: commentMap[p._id.toString()] ?? 0,
      };
    }),
    hasMore,
  };
}

export async function getPostBySlug(slug: string): Promise<FullPost | null> {
  await connectDB();

  const post = await Post.findOne({ slug, status: "published" }).lean();
  if (!post) return null;

  // Increment view count (fire and forget)
  Post.updateOne({ _id: post._id }, { $inc: { viewCount: 1 } }).exec();

  const author = await User.findById(post.authorId)
    .select("name username image level")
    .lean();

  const reactionCount = await Reaction.countDocuments({ postId: post._id });
  const commentCount = await Comment.countDocuments({
    postId: post._id,
    parentId: null,
  });

  return {
    _id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    coverImage: post.coverImage,
    blocks: post.blocks,
    tags: post.tags,
    readingTime: post.readingTime,
    xpReward: post.xpReward,
    aiSummary: post.aiSummary,
    viewCount: post.viewCount,
    publishedAt: post.publishedAt?.toISOString() ?? post.createdAt.toISOString(),
    author: author
      ? {
          _id: author._id.toString(),
          name: author.name,
          username: author.username,
          image: author.image,
          level: author.level,
        }
      : { _id: "", name: "Admin", username: "admin", level: 1 },
    reactionCount,
    commentCount,
  };
}

export async function createPost(data: {
  title: string;
  excerpt: string;
  coverImage?: string;
  blocks: IBlock[];
  tags: string[];
  status: "draft" | "published";
  xpReward?: number;
  aiSummary?: string;
}) {
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  await connectDB();

  const author = await User.findOne({ email: session.user.email }).lean();
  if (!author) throw new Error("Author not found");

  const slug = slugify(data.title);
  const readingTime = estimateReadingTime(data.blocks);

  const post = await Post.create({
    ...data,
    slug: `${slug}-${Date.now().toString(36)}`,
    authorId: author._id,
    readingTime,
    publishedAt: data.status === "published" ? new Date() : undefined,
  });

  // Update tag post counts
  if (data.tags.length > 0) {
    await Tag.updateMany(
      { slug: { $in: data.tags } },
      { $inc: { postCount: 1 } }
    );
  }

  return { id: post._id.toString(), slug: post.slug };
}

export async function updatePost(
  postId: string,
  data: Partial<{
    title: string;
    excerpt: string;
    coverImage: string;
    blocks: IBlock[];
    tags: string[];
    status: "draft" | "published";
    xpReward: number;
    aiSummary: string;
  }>
) {
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  await connectDB();

  const update: Record<string, unknown> = { ...data };

  if (data.blocks) {
    update.readingTime = estimateReadingTime(data.blocks);
  }

  if (data.status === "published") {
    const existing = await Post.findById(postId).select("publishedAt").lean();
    if (!existing?.publishedAt) {
      update.publishedAt = new Date();
    }
  }

  if (data.title) {
    update.slug = `${slugify(data.title)}-${Date.now().toString(36)}`;
  }

  await Post.findByIdAndUpdate(postId, update);
  return { success: true };
}

export async function getAdminPosts() {
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  await connectDB();

  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .select("title slug status publishedAt readingTime viewCount tags createdAt")
    .lean();

  return posts.map((p) => ({
    _id: p._id.toString(),
    title: p.title,
    slug: p.slug,
    status: p.status,
    publishedAt: p.publishedAt?.toISOString(),
    readingTime: p.readingTime,
    viewCount: p.viewCount,
    tags: p.tags,
    createdAt: p.createdAt.toISOString(),
  }));
}

export async function getAdminPostById(id: string) {
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  await connectDB();
  const post = await Post.findById(id).lean();
  if (!post) return null;

  return {
    _id: post._id.toString(),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    coverImage: post.coverImage,
    blocks: post.blocks,
    tags: post.tags,
    status: post.status,
    xpReward: post.xpReward,
    aiSummary: post.aiSummary,
  };
}

export async function deletePost(id: string) {
  const session = await auth();
  if (session?.user?.role !== "admin") throw new Error("Unauthorized");

  await connectDB();
  await Post.findByIdAndDelete(id);
  return { success: true };
}
