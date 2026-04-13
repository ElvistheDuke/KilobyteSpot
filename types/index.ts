import { ReactionType } from "@/lib/db/models/Reaction";

// ─── Feed & Posts ────────────────────────────────────────────────────────────

export interface FeedPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  readingTime: number;
  xpReward: number;
  viewCount: number;
  publishedAt: string;
  author: {
    _id: string;
    name: string;
    username: string;
    image?: string;
    level: number;
  };
  reactionCount: number;
  commentCount: number;
}

export interface FullPost extends FeedPost {
  blocks: unknown[];
  aiSummary?: string;
}

// ─── Gamification ────────────────────────────────────────────────────────────

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  username: string;
  image?: string;
  name: string;
}

export interface AchievementUnlock {
  achievementId: string;
  name: string;
  icon: string;
  desc: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

// ─── Comments ────────────────────────────────────────────────────────────────

export interface CommentWithUser {
  _id: string;
  content: string;
  parentId?: string | null;
  upvotes: string[];
  createdAt: string;
  user: {
    _id: string;
    name: string;
    username: string;
    image?: string;
    level: number;
  };
  replies?: CommentWithUser[];
}

// ─── Reactions ───────────────────────────────────────────────────────────────

export interface ReactionSummary {
  fire: number;
  heart: number;
  mindblown: number;
  rocket: number;
  userReaction?: ReactionType | null;
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export interface PublicProfile {
  _id: string;
  name: string;
  username: string;
  image?: string;
  bio?: string;
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  followersCount: number;
  followingCount: number;
  isFollowing?: boolean;
}

// ─── Tags ─────────────────────────────────────────────────────────────────────

export interface TagData {
  _id: string;
  name: string;
  slug: string;
  color: string;
  icon: string;
  postCount: number;
}
