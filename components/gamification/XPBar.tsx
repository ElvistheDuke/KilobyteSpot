"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useXPStore } from "@/lib/store/xp.store";
import { getLevelFromXP, getXPProgress } from "@/lib/gamification/levels";

interface XPBarProps {
  initialXP: number;
  initialLevel: number;
  initialStreak: number;
}

export function XPBar({ initialXP, initialLevel, initialStreak }: XPBarProps) {
  const { xp, level, streak, xpPopup, clearXPPopup, init } = useXPStore();

  // Hydrate store with server-fetched data
  useEffect(() => {
    init(initialXP, initialLevel, initialStreak);
  }, [initialXP, initialLevel, initialStreak, init]);

  const progress = getXPProgress(xp);
  const levelData = getLevelFromXP(xp);

  // Auto-clear XP popup
  useEffect(() => {
    if (xpPopup) {
      const t = setTimeout(clearXPPopup, 2000);
      return () => clearTimeout(t);
    }
  }, [xpPopup, clearXPPopup]);

  return (
    <div className="flex items-center gap-2 relative">
      {/* Streak */}
      {streak > 0 && (
        <span className="text-xs font-medium text-orange-400 flex items-center gap-0.5">
          🔥 {streak}
        </span>
      )}

      {/* Level badge */}
      <span
        className="text-xs font-mono font-bold px-2 py-0.5 rounded-full border"
        style={{
          color: levelData.color,
          borderColor: `${levelData.color}40`,
          background: `${levelData.color}15`,
        }}
      >
        Lv.{level}
      </span>

      {/* XP progress bar */}
      <div className="hidden sm:flex flex-col gap-0.5 min-w-[80px]">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${levelData.color}, ${levelData.color}cc)`,
            }}
            initial={false}
            animate={{ width: `${progress.progressPercent}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <span className="text-[9px] text-[#888899] text-right">
          {xp} XP
        </span>
      </div>

      {/* XP popup */}
      <AnimatePresence>
        {xpPopup && (
          <motion.div
            key={xpPopup.id}
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: -20, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.8 }}
            transition={{ duration: 0.4 }}
            className="absolute -top-6 right-0 text-xs font-bold text-amber-400 pointer-events-none whitespace-nowrap"
          >
            +{xpPopup.amount} XP ⚡
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
