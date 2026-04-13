"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Eye, Zap } from "lucide-react";
import { FullPost } from "@/types";
import { ReadingXPTracker } from "./ReadingXPTracker";
import { SimplifyToggle } from "./SimplifyToggle";
import { AiSummaryBox } from "./AiSummaryBox";
import { TagPill } from "@/components/shared/TagPill";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { ReactionBar } from "@/components/shared/ReactionBar";
import { IBlock } from "@/lib/db/models/Post";
import { timeAgo } from "@/lib/utils";

interface ImmersiveReaderProps {
  post: FullPost;
  children: React.ReactNode; // BlockRenderer output
}

export function ImmersiveReader({ post, children }: ImmersiveReaderProps) {
  const contentRef = useRef<HTMLElement>(null);

  return (
    <>
      {/* Reading progress bar */}
      <ReadingXPTracker
        postId={post._id}
        postXpReward={post.xpReward}
        contentRef={contentRef}
      />

      <div className="min-h-screen bg-[#0a0a12]">
        {/* Cover image */}
        {post.coverImage && (
          <div className="relative w-full h-64 md:h-96 overflow-hidden">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a12]" />
          </div>
        )}

        <div className="max-w-3xl mx-auto px-4 pb-20">
          {/* Back button */}
          <div className="py-6">
            <Link
              href="/feed"
              className="inline-flex items-center gap-2 text-sm text-[#888899] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to feed
            </Link>
          </div>

          {/* Tags */}
          <div className="flex gap-2 flex-wrap mb-4">
            {post.tags.map((tag) => (
              <TagPill key={tag} slug={tag} name={tag} />
            ))}
          </div>

          {/* Title */}
          <h1
            className="text-3xl md:text-4xl font-bold text-white leading-tight mb-4"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            {post.title}
          </h1>

          {/* Meta row */}
          <div className="flex items-center gap-4 flex-wrap mb-6 pb-6 border-b border-white/[0.08]">
            {/* Author */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-blue-500" />
              <span className="text-sm text-[#888899]">{post.author.name}</span>
              <LevelBadge level={post.author.level} size="sm" />
            </div>

            <span className="text-[#888899]/40">·</span>

            <span className="flex items-center gap-1.5 text-xs text-[#888899]">
              <Clock className="w-3.5 h-3.5" />
              {post.readingTime} min read
            </span>

            <span className="flex items-center gap-1.5 text-xs text-[#888899]">
              <Eye className="w-3.5 h-3.5" />
              {post.viewCount.toLocaleString()} views
            </span>

            <span className="flex items-center gap-1.5 text-xs text-amber-400">
              <Zap className="w-3.5 h-3.5" />
              +{post.xpReward} XP
            </span>

            <span className="text-xs text-[#888899] ml-auto">
              {timeAgo(post.publishedAt)}
            </span>
          </div>

          {/* AI Summary */}
          {post.aiSummary && <AiSummaryBox summary={post.aiSummary} />}

          {/* Simplify toggle */}
          <SimplifyToggle blocks={post.blocks as IBlock[]} />

          {/* Article content */}
          <article
            ref={contentRef}
            className="prose-sm max-w-none"
          >
            {children}
          </article>

          {/* Reactions */}
          <div className="mt-10 pt-6 border-t border-white/[0.08]">
            <ReactionBar postId={post._id} />
          </div>
        </div>
      </div>
    </>
  );
}
