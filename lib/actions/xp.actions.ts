"use server";

import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { ReadHistory } from "@/lib/db/models/ReadHistory";
import { UserAchievement } from "@/lib/db/models/UserAchievement";
import { auth } from "@/auth";
import { getLevelFromXP } from "@/lib/gamification/levels";
import { ACHIEVEMENTS, Achievement } from "@/lib/gamification/achievements";
import {
  startOfDay,
  subDays,
  isSameDay,
} from "date-fns";
import mongoose from "mongoose";

export interface XPResult {
  xpEarned: number;
  newXP: number;
  newLevel: number;
  leveledUp: boolean;
  newAchievements: Achievement[];
}

// XP milestones for reading
const READING_XP: Record<number, number> = {
  25: 10,
  50: 15,
  75: 20,
  100: 30,
};

export async function awardReadingXP(
  postId: string,
  scrollDepth: number,
  postXpReward: number
): Promise<XPResult | null> {
  const session = await auth();
  if (!session?.user) return null;

  await connectDB();

  const userId = session.user.id;
  const mongoPostId = new mongoose.Types.ObjectId(postId);
  const mongoUserId = new mongoose.Types.ObjectId(userId);

  // Get or create read record
  let readRecord = await ReadHistory.findOne({
    userId: mongoUserId,
    postId: mongoPostId,
  });

  const previousDepth = readRecord?.scrollDepth ?? 0;

  // Calculate which new milestones were just crossed
  let xpToAward = 0;
  for (const [milestone, xp] of Object.entries(READING_XP)) {
    const m = Number(milestone);
    if (scrollDepth >= m && previousDepth < m) {
      xpToAward += xp;
    }
  }

  // Bonus XP on full read
  if (scrollDepth >= 100 && previousDepth < 100) {
    xpToAward += postXpReward;
  }

  if (xpToAward === 0) return null;

  // Update read record
  if (readRecord) {
    readRecord.scrollDepth = Math.max(scrollDepth, previousDepth);
    readRecord.xpEarned += xpToAward;
    if (scrollDepth >= 80 && !readRecord.completedAt) {
      readRecord.completedAt = new Date();
    }
    await readRecord.save();
  } else {
    await ReadHistory.create({
      userId: mongoUserId,
      postId: mongoPostId,
      scrollDepth,
      xpEarned: xpToAward,
      completedAt: scrollDepth >= 80 ? new Date() : undefined,
    });
  }

  return awardXP(userId, xpToAward);
}

export async function awardXP(
  userId: string,
  amount: number
): Promise<XPResult> {
  await connectDB();

  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const oldLevel = user.level;
  user.xp += amount;

  const newLevel = getLevelFromXP(user.xp);
  user.level = newLevel.level;
  await user.save();

  const leveledUp = newLevel.level > oldLevel;

  // Check achievements
  const newAchievements = await checkAchievements(userId, user.xp, user.level, user.streak);

  return {
    xpEarned: amount,
    newXP: user.xp,
    newLevel: user.level,
    leveledUp,
    newAchievements,
  };
}

export async function checkAchievements(
  userId: string,
  xp: number,
  level: number,
  streak: number
): Promise<Achievement[]> {
  await connectDB();

  // Get existing achievements
  const existing = await UserAchievement.find({ userId }).select("achievementId").lean();
  const existingIds = new Set(existing.map((a) => a.achievementId));

  // Count reads
  const readCount = await ReadHistory.countDocuments({
    userId,
    completedAt: { $exists: true },
  });

  // Count comments (import lazily to avoid circular)
  const { Comment } = await import("@/lib/db/models/Comment");
  const commentCount = await Comment.countDocuments({ userId });

  // Count reactions
  const { Reaction } = await import("@/lib/db/models/Reaction");
  const reactionCount = await Reaction.countDocuments({ userId });

  // Count follows
  const { Follow } = await import("@/lib/db/models/Follow");
  const followCount = await Follow.countDocuments({ followerId: userId });

  const conditions: Record<string, boolean> = {
    first_read: readCount >= 1,
    five_reads: readCount >= 5,
    fifty_reads: readCount >= 50,
    hundred_reads: readCount >= 100,
    first_comment: commentCount >= 1,
    streak_3: streak >= 3,
    streak_7: streak >= 7,
    streak_30: streak >= 30,
    level_5: level >= 5,
    level_10: level >= 10,
    first_reaction: reactionCount >= 1,
    first_follow: followCount >= 1,
    xp_1000: xp >= 1000,
  };

  const newlyUnlocked: Achievement[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (!existingIds.has(achievement.id) && conditions[achievement.id]) {
      await UserAchievement.create({
        userId,
        achievementId: achievement.id,
      }).catch(() => null); // ignore dup key errors
      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}

export async function handleDailyLogin(userId: string): Promise<void> {
  await connectDB();

  const user = await User.findById(userId);
  if (!user) return;

  const today = startOfDay(new Date());
  const yesterday = subDays(today, 1);

  if (!user.lastActiveDate) {
    user.streak = 1;
    user.lastActiveDate = today;
    await user.save();
    await awardXP(userId, 25);
    return;
  }

  if (isSameDay(user.lastActiveDate, today)) {
    // Already logged in today — no action
    return;
  }

  if (isSameDay(user.lastActiveDate, yesterday)) {
    // Consecutive day
    user.streak += 1;
    user.lastActiveDate = today;
    await user.save();

    const multiplier = user.streak >= 7 ? 2 : user.streak >= 3 ? 1.5 : 1;
    await awardXP(userId, Math.floor(25 * multiplier));
  } else {
    // Streak broken
    user.streak = 1;
    user.lastActiveDate = today;
    await user.save();
    await awardXP(userId, 25);
  }
}
