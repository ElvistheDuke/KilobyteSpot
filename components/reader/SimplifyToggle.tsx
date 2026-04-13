"use client";

import { useState } from "react";
import { Wand2, Loader2 } from "lucide-react";
import { simplifyContent } from "@/lib/actions/ai.actions";
import { IBlock } from "@/lib/db/models/Post";

interface SimplifyToggleProps {
  blocks: IBlock[];
}

export function SimplifyToggle({ blocks }: SimplifyToggleProps) {
  const [simplified, setSimplified] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showing, setShowing] = useState(false);

  const handleSimplify = async () => {
    if (simplified) {
      setShowing((s) => !s);
      return;
    }

    setLoading(true);
    try {
      const result = await simplifyContent(blocks);
      setSimplified(result);
      setShowing(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6">
      <button
        onClick={handleSimplify}
        disabled={loading}
        className="flex items-center gap-2 text-sm text-[#888899] hover:text-violet-300 border border-white/10 hover:border-violet-500/30 px-3 py-1.5 rounded-lg transition-all disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Wand2 className="w-4 h-4" />
        )}
        {loading ? "Simplifying..." : showing ? "Show original" : "Simplify for me"}
      </button>

      {showing && simplified && (
        <div className="mt-4 p-5 rounded-xl border border-blue-500/20 bg-blue-500/[0.05]">
          <div className="flex items-center gap-2 mb-3">
            <Wand2 className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
              Simplified Version
            </span>
          </div>
          <div className="text-sm text-[#d0d0e8] leading-relaxed whitespace-pre-wrap">
            {simplified}
          </div>
        </div>
      )}
    </div>
  );
}
