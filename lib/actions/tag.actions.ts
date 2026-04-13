"use server";

import { connectDB } from "@/lib/db/mongoose";
import { Tag } from "@/lib/db/models/Tag";
import { TagData } from "@/types";
import { BUILT_IN_TAGS } from "@/lib/constants/tags";

export async function seedTags() {
  await connectDB();
  for (const tag of BUILT_IN_TAGS) {
    await Tag.findOneAndUpdate({ slug: tag.slug }, tag, { upsert: true });
  }
  return { success: true };
}

export async function getAllTags(): Promise<TagData[]> {
  await connectDB();
  const tags = await Tag.find().sort({ postCount: -1 }).lean();
  return tags.map((t) => ({
    _id: t._id.toString(),
    name: t.name,
    slug: t.slug,
    color: t.color,
    icon: t.icon,
    postCount: t.postCount,
  }));
}

export async function getTagBySlug(slug: string): Promise<TagData | null> {
  await connectDB();
  const tag = await Tag.findOne({ slug }).lean();
  if (!tag) return null;
  return {
    _id: tag._id.toString(),
    name: tag.name,
    slug: tag.slug,
    color: tag.color,
    icon: tag.icon,
    postCount: tag.postCount,
  };
}
