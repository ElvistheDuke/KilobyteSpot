import Link from "next/link";
import { cn } from "@/lib/utils";

interface TagPillProps {
  slug: string;
  name: string;
  color?: string;
  className?: string;
  onClick?: () => void;
}

export function TagPill({ slug, name, color, className, onClick }: TagPillProps) {
  const style = color
    ? {
        background: `${color}20`,
        borderColor: `${color}50`,
        color: color,
      }
    : undefined;

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={cn("tag-pill cursor-pointer", className)}
        style={style}
      >
        #{name}
      </button>
    );
  }

  return (
    <Link
      href={`/tags/${slug}`}
      className={cn("tag-pill", className)}
      style={style}
    >
      #{name}
    </Link>
  );
}
