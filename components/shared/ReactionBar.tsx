"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getReactions, toggleReaction } from "@/lib/actions/reaction.actions";
import { ReactionSummary } from "@/types";
import { ReactionType } from "@/lib/db/models/Reaction";
import { cn } from "@/lib/utils";

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: "fire", emoji: "🔥", label: "Fire" },
  { type: "heart", emoji: "❤️", label: "Heart" },
  { type: "mindblown", emoji: "🤯", label: "Mind Blown" },
  { type: "rocket", emoji: "🚀", label: "Rocket" },
];

interface ReactionBarProps {
  postId: string;
}

export function ReactionBar({ postId }: ReactionBarProps) {
  const { data: session } = useSession();
  const [reactions, setReactions] = useState<ReactionSummary | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getReactions(postId).then(setReactions);
  }, [postId]);

  const handleReact = async (type: ReactionType) => {
    if (!session?.user || loading) return;

    setLoading(true);
    try {
      const updated = await toggleReaction(postId, type);
      setReactions(updated);
    } finally {
      setLoading(false);
    }
  };

  const total = reactions
    ? reactions.fire + reactions.heart + reactions.mindblown + reactions.rocket
    : 0;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs text-[#888899]">
        {total > 0 ? `${total} reaction${total !== 1 ? "s" : ""}` : "Be the first to react"}
      </span>

      <div className="flex gap-2">
        {REACTIONS.map(({ type, emoji, label }) => {
          const count = reactions?.[type] ?? 0;
          const isActive = reactions?.userReaction === type;

          return (
            <button
              key={type}
              onClick={() => handleReact(type)}
              disabled={!session?.user || loading}
              title={label}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all border",
                isActive
                  ? "bg-violet-600/20 border-violet-500/40 text-violet-300"
                  : "bg-white/[0.04] border-white/10 text-[#888899] hover:bg-white/[0.08] hover:border-white/20",
                (!session?.user || loading) && "opacity-50 cursor-default"
              )}
            >
              <span>{emoji}</span>
              {count > 0 && <span className="text-xs font-medium">{count}</span>}
            </button>
          );
        })}
      </div>

      {!session?.user && (
        <span className="text-xs text-[#888899]">Sign in to react</span>
      )}
    </div>
  );
}
