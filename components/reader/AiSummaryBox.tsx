import { Sparkles } from "lucide-react";

interface AiSummaryBoxProps {
  summary: string;
}

export function AiSummaryBox({ summary }: AiSummaryBoxProps) {
  return (
    <div className="my-6 p-4 rounded-xl border border-violet-500/20 bg-violet-500/[0.06]">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-violet-400" />
        <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
          AI TL;DR
        </span>
      </div>
      <p className="text-sm text-[#d0d0e8] leading-relaxed">{summary}</p>
    </div>
  );
}
