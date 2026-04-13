"use server";

import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { UserAchievement } from "@/lib/db/models/UserAchievement";
import { ReadHistory } from "@/lib/db/models/ReadHistory";
import { Post } from "@/lib/db/models/Post";
import { getFollowCounts, isFollowing } from "./follow.actions";
import { ACHIEVEMENTS } from "@/lib/gamification/achievements";
import { PublicProfile, FeedPost } from "@/types";
import mongoose from "mongoose";

export async function getUserProfile(
  username: string
): Promise<PublicProfile | null> {
  await connectDB();

  const user = await User.findOne({ username }).lean();
  if (!user) return null;

  const { followers, following } = await getFollowCounts(user._id.toString());
  const followingStatus = await isFollowing(user._id.toString());

  return {
    _id: user._id.toString(),
    name: user.name,
    username: user.username,
    image: user.image,
    bio: user.bio,
    xp: user.xp,
    level: user.level,
    streak: user.streak,
    createdAt: user.createdAt.toISOString(),
    followersCount: followers,
    followingCount: following,
    isFollowing: followingStatus,
  };
}

export async function getUserAchievements(userId: string) {
  await connectDB();

  const unlocked = await UserAchievement.find({ userId }).lean();
  const unlockedIds = new Set(unlocked.map((a) => a.achievementId));

  return ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlockedAt: unlocked.find((u) => u.achievementId === achievement.id)
      ?.unlockedAt?.toISOString(),
    unlocked: unlockedIds.has(achievement.id),
  }));
}

export async function getReadingHistory(
  userId: string
): Promise<FeedPost[]> {
  await connectDB();

  const history = await ReadHistory.find({
    userId: new mongoose.Types.ObjectId(userId),
    completedAt: { $exists: true },
  })
    .sort({ completedAt: -1 })
    .limit(20)
    .lean();

  if (!history.length) return [];

  const postIds = history.map((h) => h.postId);
  const posts = await Post.find({ _id: { $in: postIds }, status: "published" })
    .select("title slug excerpt coverImage tags readingTime xpReward viewCount publishedAt authorId")
    .lean();

  return posts.map((p) => ({
    _id: p._id.toString(),
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    coverImage: p.coverImage,
    tags: p.tags,
    readingTime: p.readingTime,
    xpReward: p.xpReward,
    viewCount: p.viewCount,
    publishedAt: p.publishedAt?.toISOString() ?? p.createdAt?.toISOString() ?? "",
    author: { _id: "", name: "Admin", username: "admin", level: 1 },
    reactionCount: 0,
    commentCount: 0,
  }));
}
