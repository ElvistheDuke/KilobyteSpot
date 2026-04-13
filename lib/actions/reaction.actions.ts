"use server";

import { connectDB } from "@/lib/db/mongoose";
import { Reaction, ReactionType } from "@/lib/db/models/Reaction";
import { auth } from "@/auth";
import { awardXP } from "./xp.actions";
import mongoose from "mongoose";
import { ReactionSummary } from "@/types";

export async function getReactions(postId: string): Promise<ReactionSummary> {
  await connectDB();
  const session = await auth();

  const reactions = await Reaction.find({
    postId: new mongoose.Types.ObjectId(postId),
  }).lean();

  const counts = { fire: 0, heart: 0, mindblown: 0, rocket: 0 };
  let userReaction: ReactionType | null = null;

  for (const r of reactions) {
    counts[r.type]++;
    if (session?.user?.id && r.userId.toString() === session.user.id) {
      userReaction = r.type;
    }
  }

  return { ...counts, userReaction };
}

export async function toggleReaction(
  postId: string,
  type: ReactionType
): Promise<ReactionSummary> {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated");

  await connectDB();

  const userId = new mongoose.Types.ObjectId(session.user.id);
  const mongoPostId = new mongoose.Types.ObjectId(postId);

  const existing = await Reaction.findOne({ postId: mongoPostId, userId });

  if (existing) {
    if (existing.type === type) {
      // Toggle off
      await Reaction.deleteOne({ _id: existing._id });
    } else {
      // Switch reaction type
      existing.type = type;
      await existing.save();
    }
  } else {
    // New reaction — award XP
    await Reaction.create({ postId: mongoPostId, userId, type });
    await awardXP(session.user.id, 5).catch(() => null);
  }

  return getReactions(postId);
}
