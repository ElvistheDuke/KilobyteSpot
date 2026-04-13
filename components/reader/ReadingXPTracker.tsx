"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { awardReadingXP } from "@/lib/actions/xp.actions";
import { useXPStore } from "@/lib/store/xp.store";
import { getAchievement } from "@/lib/gamification/achievements";

interface ReadingXPTrackerProps {
  postId: string;
  postXpReward: number;
  contentRef: React.RefObject<HTMLElement | null>;
}

const MILESTONES = [25, 50, 75, 100];

export function ReadingXPTracker({
  postId,
  postXpReward,
  contentRef,
}: ReadingXPTrackerProps) {
  const { data: session } = useSession();
  const { addXP, showAchievement } = useXPStore();
  const awardedMilestones = useRef<Set<number>>(new Set());
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    if (!session?.user) return;

    const handleScroll = () => {
      const el = contentRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalHeight = rect.height;
      const scrolled = Math.max(0, windowHeight - rect.top);
      const progress = Math.min(100, Math.round((scrolled / totalHeight) * 100));

      setReadingProgress(progress);

      // Check milestones
      for (const milestone of MILESTONES) {
        if (progress >= milestone && !awardedMilestones.current.has(milestone)) {
          awardedMilestones.current.add(milestone);

          // Award XP via server action
          awardReadingXP(postId, milestone, postXpReward).then((result) => {
            if (result && result.xpEarned > 0) {
              addXP(result.xpEarned);

              // Trigger achievement modals
              for (const achievement of result.newAchievements) {
                showAchievement({
                  achievementId: achievement.id,
                  name: achievement.name,
                  icon: achievement.icon,
                  desc: achievement.desc,
                  rarity: achievement.rarity,
                });
              }
            }
          });
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Check on mount
    return () => window.removeEventListener("scroll", handleScroll);
  }, [session, postId, postXpReward, contentRef, addXP, showAchievement]);

  return (
    <div
      className="reading-progress"
      style={{ width: `${readingProgress}%` }}
      aria-hidden="true"
    />
  );
}
