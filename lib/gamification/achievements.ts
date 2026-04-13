export interface Achievement {
  id: string;
  name: string;
  icon: string;
  desc: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_read",
    name: "First Blood",
    icon: "👾",
    desc: "Read your first article",
    rarity: "common",
  },
  {
    id: "five_reads",
    name: "Getting Warmed Up",
    icon: "🔥",
    desc: "Read 5 articles",
    rarity: "common",
  },
  {
    id: "fifty_reads",
    name: "Bookworm",
    icon: "📚",
    desc: "Read 50 articles",
    rarity: "rare",
  },
  {
    id: "hundred_reads",
    name: "Voracious",
    icon: "🧠",
    desc: "Read 100 articles",
    rarity: "epic",
  },
  {
    id: "first_comment",
    name: "Speak Up",
    icon: "💬",
    desc: "Post your first comment",
    rarity: "common",
  },
  {
    id: "streak_3",
    name: "On Fire",
    icon: "🔥",
    desc: "3-day reading streak",
    rarity: "common",
  },
  {
    id: "streak_7",
    name: "Weekly Warrior",
    icon: "⚔️",
    desc: "7-day reading streak",
    rarity: "rare",
  },
  {
    id: "streak_30",
    name: "Unstoppable",
    icon: "💎",
    desc: "30-day reading streak",
    rarity: "legendary",
  },
  {
    id: "level_5",
    name: "Mid Tier Menace",
    icon: "⚡",
    desc: "Reach Level 5",
    rarity: "rare",
  },
  {
    id: "level_10",
    name: "KILOBYTE",
    icon: "🏆",
    desc: "Reach Max Level",
    rarity: "legendary",
  },
  {
    id: "first_reaction",
    name: "Feelin It",
    icon: "❤️",
    desc: "React to your first article",
    rarity: "common",
  },
  {
    id: "first_follow",
    name: "Social",
    icon: "🤝",
    desc: "Follow another user",
    rarity: "common",
  },
  {
    id: "xp_1000",
    name: "4-Figure Gang",
    icon: "💰",
    desc: "Earn 1000 total XP",
    rarity: "rare",
  },
];

export const RARITY_COLORS = {
  common: "#6b7280",
  rare: "#3b82f6",
  epic: "#8b5cf6",
  legendary: "#f59e0b",
};

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
