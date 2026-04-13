"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useXPStore } from "@/lib/store/xp.store";
import { RARITY_COLORS } from "@/lib/gamification/achievements";
import { X } from "lucide-react";

export function AchievementModal() {
  const { pendingAchievement, clearAchievement } = useXPStore();

  // Auto-dismiss after 5s
  useEffect(() => {
    if (pendingAchievement) {
      const t = setTimeout(clearAchievement, 5000);
      return () => clearTimeout(t);
    }
  }, [pendingAchievement, clearAchievement]);

  return (
    <AnimatePresence>
      {pendingAchievement && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-6 right-6 z-[200] max-w-xs"
        >
          <div
            className="glass-card p-4 flex items-start gap-3 shadow-2xl"
            style={{
              borderColor: `${RARITY_COLORS[pendingAchievement.rarity]}40`,
              boxShadow: `0 0 30px ${RARITY_COLORS[pendingAchievement.rarity]}30`,
            }}
          >
            {/* Confetti-like glow */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
              style={{ background: `${RARITY_COLORS[pendingAchievement.rarity]}20` }}
            >
              {pendingAchievement.icon}
            </div>

            <div className="flex-1 min-w-0">
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-0.5"
                style={{ color: RARITY_COLORS[pendingAchievement.rarity] }}
              >
                Achievement Unlocked
              </p>
              <p className="text-sm font-bold text-white">{pendingAchievement.name}</p>
              <p className="text-xs text-[#888899] mt-0.5">{pendingAchievement.desc}</p>
            </div>

            <button
              onClick={clearAchievement}
              className="text-[#888899] hover:text-white transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
