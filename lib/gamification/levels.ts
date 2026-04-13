export interface Level {
  level: number;
  title: string;
  xpRequired: number;
  color: string;
}

export const LEVELS: Level[] = [
  { level: 1,  title: "Newbie",      xpRequired: 0,     color: "#6b7280" },
  { level: 2,  title: "Coder",       xpRequired: 150,   color: "#3b82f6" },
  { level: 3,  title: "Hacker",      xpRequired: 400,   color: "#8b5cf6" },
  { level: 4,  title: "Dev",         xpRequired: 800,   color: "#7c3aed" },
  { level: 5,  title: "Engineer",    xpRequired: 1500,  color: "#6d28d9" },
  { level: 6,  title: "Architect",   xpRequired: 2500,  color: "#ec4899" },
  { level: 7,  title: "Wizard",      xpRequired: 4000,  color: "#f59e0b" },
  { level: 8,  title: "Guru",        xpRequired: 6000,  color: "#f97316" },
  { level: 9,  title: "Legend",      xpRequired: 9000,  color: "#ef4444" },
  { level: 10, title: "KILOBYTE",    xpRequired: 13000, color: "#10b981" },
];

export function getLevelFromXP(xp: number): Level {
  let currentLevel = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.xpRequired) {
      currentLevel = level;
    } else {
      break;
    }
  }
  return currentLevel;
}

export function getNextLevel(currentLevel: number): Level | null {
  return LEVELS.find((l) => l.level === currentLevel + 1) ?? null;
}

export function getXPProgress(xp: number): {
  current: Level;
  next: Level | null;
  progressPercent: number;
  xpInCurrentLevel: number;
  xpNeededForNext: number;
} {
  const current = getLevelFromXP(xp);
  const next = getNextLevel(current.level);

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpInCurrentLevel: xp - current.xpRequired,
      xpNeededForNext: 0,
    };
  }

  const xpInCurrentLevel = xp - current.xpRequired;
  const xpNeededForNext = next.xpRequired - current.xpRequired;
  const progressPercent = Math.floor((xpInCurrentLevel / xpNeededForNext) * 100);

  return { current, next, progressPercent, xpInCurrentLevel, xpNeededForNext };
}
