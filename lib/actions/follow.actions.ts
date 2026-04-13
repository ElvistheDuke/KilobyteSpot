"use server";

import { connectDB } from "@/lib/db/mongoose";
import { Follow } from "@/lib/db/models/Follow";
import { User } from "@/lib/db/models/User";
import { auth } from "@/auth";
import { awardXP } from "./xp.actions";
import mongoose from "mongoose";

export async function followUser(targetUserId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  await connectDB();

  const dbUser = await User.findOne({ email: session.user.email }).lean();
  if (!dbUser) throw new Error("User not found");

  const followerId = dbUser._id;
  const followingId = new mongoose.Types.ObjectId(targetUserId);

  if (followerId.toString() === targetUserId) {
    throw new Error("Cannot follow yourself");
  }

  const existing = await Follow.findOne({ followerId, followingId });

  if (existing) {
    await Follow.deleteOne({ _id: existing._id });
    return { following: false };
  } else {
    await Follow.create({ followerId, followingId });
    await awardXP(followerId.toString(), 5).catch(() => null);
    return { following: true };
  }
}

export async function getFollowCounts(userId: string) {
  await connectDB();
  const mongoId = new mongoose.Types.ObjectId(userId);

  const [followers, following] = await Promise.all([
    Follow.countDocuments({ followingId: mongoId }),
    Follow.countDocuments({ followerId: mongoId }),
  ]);

  return { followers, following };
}

export async function isFollowing(targetUserId: string): Promise<boolean> {
  const session = await auth();
  if (!session?.user) return false;

  await connectDB();
  const dbUser = await User.findOne({ email: session.user.email })
    .select("_id")
    .lean();
  if (!dbUser) return false;

  const exists = await Follow.findOne({
    followerId: dbUser._id,
    followingId: new mongoose.Types.ObjectId(targetUserId),
  });

  return !!exists;
}
