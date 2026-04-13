"use server";

import { connectDB } from "@/lib/db/mongoose";
import { Comment } from "@/lib/db/models/Comment";
import { User } from "@/lib/db/models/User";
import { auth } from "@/auth";
import { awardXP } from "./xp.actions";
import mongoose from "mongoose";
import { CommentWithUser } from "@/types";

export async function getComments(postId: string): Promise<CommentWithUser[]> {
  await connectDB();

  const comments = await Comment.find({
    postId: new mongoose.Types.ObjectId(postId),
  })
    .sort({ createdAt: -1 })
    .lean();

  const userIds = [...new Set(comments.map((c) => c.userId.toString()))];
  const users = await User.find({
    _id: { $in: userIds.map((id) => new mongoose.Types.ObjectId(id)) },
  })
    .select("name username image level")
    .lean();

  const userMap = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

  // Build flat list, then nest replies under their parents
  const flat: CommentWithUser[] = comments.map((c) => {
    const user = userMap[c.userId.toString()];
    return {
      _id: c._id.toString(),
      content: c.content,
      parentId: c.parentId?.toString() ?? null,
      upvotes: c.upvotes.map((id) => id.toString()),
      createdAt: c.createdAt.toISOString(),
      user: user
        ? {
            _id: user._id.toString(),
            name: user.name,
            username: user.username,
            image: user.image,
            level: user.level,
          }
        : { _id: "", name: "Unknown", username: "unknown", level: 1 },
      replies: [],
    };
  });

  // Nest replies
  const topLevel: CommentWithUser[] = [];
  const byId = Object.fromEntries(flat.map((c) => [c._id, c]));

  for (const c of flat) {
    if (c.parentId && byId[c.parentId]) {
      byId[c.parentId].replies = byId[c.parentId].replies ?? [];
      byId[c.parentId].replies!.push(c);
    } else {
      topLevel.push(c);
    }
  }

  return topLevel;
}

export async function createComment(
  postId: string,
  content: string,
  parentId?: string
) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  if (!content.trim() || content.length > 1000) {
    throw new Error("Invalid comment content");
  }

  await connectDB();

  const dbUser = await User.findOne({ email: session.user.email }).lean();
  if (!dbUser) throw new Error("User not found");

  await Comment.create({
    postId: new mongoose.Types.ObjectId(postId),
    userId: dbUser._id,
    content: content.trim(),
    parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
  });

  // Award XP for commenting
  await awardXP(dbUser._id.toString(), 20).catch(() => null);

  return { success: true };
}

export async function upvoteComment(commentId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  await connectDB();

  const dbUser = await User.findOne({ email: session.user.email }).lean();
  if (!dbUser) throw new Error("User not found");

  const userId = dbUser._id;
  const comment = await Comment.findById(commentId);
  if (!comment) throw new Error("Comment not found");

  const alreadyUpvoted = comment.upvotes.some(
    (id) => id.toString() === userId.toString()
  );

  if (alreadyUpvoted) {
    comment.upvotes = comment.upvotes.filter(
      (id) => id.toString() !== userId.toString()
    );
  } else {
    comment.upvotes.push(userId);
    // Award XP to comment author if not self-upvoting
    if (comment.userId.toString() !== userId.toString()) {
      await awardXP(comment.userId.toString(), 5).catch(() => null);
    }
  }

  await comment.save();
  return { upvotes: comment.upvotes.length };
}
