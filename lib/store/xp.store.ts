"use client";

import { create } from "zustand";
import { getXPProgress } from "@/lib/gamification/levels";
import { AchievementUnlock } from "@/types";

interface XPState {
  xp: number;
  level: number;
  streak: number;
  pendingAchievement: AchievementUnlock | null;
  xpPopup: { amount: number; id: string } | null;

  // Initialise from session
  init: (xp: number, level: number, streak: number) => void;

  // Called after a successful awardXP server action
  addXP: (amount: number) => void;

  // Achievement celebration
  showAchievement: (achievement: AchievementUnlock) => void;
  clearAchievement: () => void;

  // XP pop-up ("+50 XP" toast)
  showXPPopup: (amount: number) => void;
  clearXPPopup: () => void;

  getProgress: () => ReturnType<typeof getXPProgress>;
}

export const useXPStore = create<XPState>((set, get) => ({
  xp: 0,
  level: 1,
  streak: 0,
  pendingAchievement: null,
  xpPopup: null,

  init: (xp, level, streak) => set({ xp, level, streak }),

  addXP: (amount) => {
    const newXP = get().xp + amount;
    const progress = getXPProgress(newXP);
    set({
      xp: newXP,
      level: progress.current.level,
      xpPopup: { amount, id: `${Date.now()}` },
    });
  },

  showAchievement: (achievement) => set({ pendingAchievement: achievement }),
  clearAchievement: () => set({ pendingAchievement: null }),
  showXPPopup: (amount) => set({ xpPopup: { amount, id: `${Date.now()}` } }),
  clearXPPopup: () => set({ xpPopup: null }),

  getProgress: () => getXPProgress(get().xp),
}));
