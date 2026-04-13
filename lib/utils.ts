import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { IBlock } from "./db/models/Post";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadingTime(blocks: IBlock[]): number {
  let wordCount = 0;

  function countWords(block: IBlock) {
    if (Array.isArray(block.content)) {
      for (const item of block.content as { text?: string }[]) {
        if (item.text) {
          wordCount += item.text.split(/\s+/).filter(Boolean).length;
        }
      }
    }
    if (block.children) {
      block.children.forEach(countWords);
    }
  }

  blocks.forEach(countWords);
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeAgo(date: string | Date): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 30) return formatDate(date);
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMins > 0) return `${diffMins}m ago`;
  return "just now";
}
