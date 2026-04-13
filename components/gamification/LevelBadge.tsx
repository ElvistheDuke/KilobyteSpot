import { LEVELS } from "@/lib/gamification/levels";
import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
  showTitle?: boolean;
  className?: string;
}

export function LevelBadge({
  level,
  size = "md",
  showTitle = false,
  className,
}: LevelBadgeProps) {
  const levelData = LEVELS.find((l) => l.level === level) ?? LEVELS[0];

  const sizeStyles = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-1",
    lg: "text-sm px-3 py-1.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-semibold font-mono border",
        sizeStyles[size],
        className
      )}
      style={{
        color: levelData.color,
        borderColor: `${levelData.color}40`,
        background: `${levelData.color}15`,
      }}
    >
      <span>Lv.{level}</span>
      {showTitle && <span className="opacity-80">{levelData.title}</span>}
    </span>
  );
}
