"use client";

import { useState } from "react";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";
import { assistWriting } from "@/lib/actions/ai.actions";
import { toast } from "sonner";

const QUICK_PROMPTS = [
  "Make this clearer and more concise",
  "Add a beginner-friendly explanation",
  "Make this more engaging and punchy",
  "Fix grammar and improve flow",
  "Add a concrete code example",
];

export function AiWritingPanel() {
  const [selectedText, setSelectedText] = useState("");
  const [instruction, setInstruction] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAssist = async (customInstruction?: string) => {
    const inst = customInstruction ?? instruction;
    if (!selectedText.trim() || !inst.trim()) {
      toast.error("Paste text and choose an instruction");
      return;
    }

    setLoading(true);
    setResult("");
    try {
      const improved = await assistWriting(selectedText, inst);
      setResult(improved);
    } catch {
      toast.error("AI assist failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-violet-400" />
        <span className="text-sm font-semibold text-white">AI Writing Assistant</span>
      </div>

      {/* Paste text */}
      <div>
        <label className="text-xs text-[#888899] mb-1.5 block">
          Paste text to improve
        </label>
        <textarea
          value={selectedText}
          onChange={(e) => setSelectedText(e.target.value)}
          placeholder="Paste a paragraph or section here..."
          rows={5}
          className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500/50 resize-none"
        />
      </div>

      {/* Quick prompts */}
      <div>
        <label className="text-xs text-[#888899] mb-1.5 block">Quick prompts</label>
        <div className="flex flex-col gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleAssist(prompt)}
              disabled={loading || !selectedText.trim()}
              className="text-left text-xs px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[#888899] hover:text-white hover:border-violet-500/30 transition-all disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Custom instruction */}
      <div>
        <label className="text-xs text-[#888899] mb-1.5 block">
          Or custom instruction
        </label>
        <div className="flex gap-2">
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. Make it funnier..."
            className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500/50"
          />
          <button
            onClick={() => handleAssist()}
            disabled={loading || !selectedText.trim() || !instruction.trim()}
            className="px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-violet-400">Result</label>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-[#888899] hover:text-white transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="bg-violet-500/[0.06] border border-violet-500/20 rounded-lg p-3 text-sm text-[#d0d0e8] leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
