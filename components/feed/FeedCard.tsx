import Link from "next/link";
import Image from "next/image";
import { Clock, Eye, Zap, MessageSquare, Heart } from "lucide-react";
import { FeedPost } from "@/types";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { timeAgo } from "@/lib/utils";

interface FeedCardProps {
  post: FeedPost;
}

export function FeedCard({ post }: FeedCardProps) {
  return (
    <Link href={`/article/${post.slug}`} className="block group">
      <article className="glass-card-hover overflow-hidden h-full flex flex-col">
        {/* Cover image */}
        <div className="relative w-full aspect-[16/9] bg-white/[0.03] overflow-hidden">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-900/40 to-blue-900/40 flex items-center justify-center">
              <Zap className="w-8 h-8 text-violet-400/40" />
            </div>
          )}

          {/* XP badge overlay */}
          <div className="absolute top-3 right-3">
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-black/60 text-amber-400 backdrop-blur-sm border border-amber-400/20">
              +{post.xpReward} XP
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col gap-3 flex-1">
          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="tag-pill text-[10px]">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h2 className="text-sm font-semibold text-white leading-snug line-clamp-2 group-hover:text-violet-300 transition-colors">
            {post.title}
          </h2>

          {/* Excerpt */}
          <p className="text-xs text-[#888899] line-clamp-2 flex-1">
            {post.excerpt}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
            {/* Author */}
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-600 to-blue-500 shrink-0" />
              <span className="text-[11px] text-[#888899] truncate">
                {post.author.name}
              </span>
              <LevelBadge level={post.author.level} size="sm" />
            </div>

            {/* Meta */}
            <div className="flex items-center gap-2.5 text-[#888899] shrink-0">
              <span className="flex items-center gap-1 text-[10px]">
                <Clock className="w-3 h-3" />
                {post.readingTime}m
              </span>
              <span className="flex items-center gap-1 text-[10px]">
                <Heart className="w-3 h-3" />
                {post.reactionCount}
              </span>
              <span className="flex items-center gap-1 text-[10px]">
                <MessageSquare className="w-3 h-3" />
                {post.commentCount}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-[#888899]/60">{timeAgo(post.publishedAt)}</p>
        </div>
      </article>
    </Link>
  );
}
