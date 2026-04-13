"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { Loader2, Sparkles, Eye, Save, Send } from "lucide-react";
import { createPost, updatePost } from "@/lib/actions/post.actions";
import { generateSummary } from "@/lib/actions/ai.actions";
import { BUILT_IN_TAGS } from "@/lib/constants/tags";

// Lazy-load BlockNote to avoid SSR issues
const BlockNoteEditorWrapper = dynamic(
  () => import("./BlockNoteEditorWrapper"),
  { ssr: false, loading: () => <EditorPlaceholder /> }
);

function EditorPlaceholder() {
  return (
    <div className="min-h-[400px] bg-white/[0.02] rounded-xl border border-white/[0.06] flex items-center justify-center">
      <Loader2 className="w-6 h-6 text-[#888899] animate-spin" />
    </div>
  );
}

interface PostEditorProps {
  postId?: string;
  initialData?: {
    title: string;
    excerpt: string;
    coverImage?: string;
    blocks: unknown[];
    tags: string[];
    status: "draft" | "published";
    xpReward: number;
    aiSummary?: string;
  };
}

export function PostEditor({ postId, initialData }: PostEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData?.tags ?? []
  );
  const [xpReward, setXpReward] = useState(initialData?.xpReward ?? 50);
  const [blocks, setBlocks] = useState<unknown[]>(initialData?.blocks ?? []);
  const [saving, setSaving] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [aiSummary, setAiSummary] = useState(initialData?.aiSummary ?? "");

  const handleBlocksChange = useCallback((newBlocks: unknown[]) => {
    setBlocks(newBlocks);
  }, []);

  const toggleTag = (slug: string) => {
    setSelectedTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug]
    );
  };

  const handleGenerateSummary = async () => {
    if (!blocks.length) {
      toast.error("Add some content first");
      return;
    }
    setGeneratingSummary(true);
    try {
      const summary = await generateSummary(blocks as never);
      setAiSummary(summary);
      toast.success("AI summary generated!");
    } catch {
      toast.error("Failed to generate summary");
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleSave = async (status: "draft" | "published") => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!excerpt.trim()) {
      toast.error("Excerpt is required");
      return;
    }

    setSaving(true);
    try {
      const data = {
        title,
        excerpt,
        coverImage: coverImage || undefined,
        blocks: blocks as never,
        tags: selectedTags,
        status,
        xpReward,
        aiSummary: aiSummary || undefined,
      };

      if (postId) {
        await updatePost(postId, data);
        toast.success(status === "published" ? "Post published!" : "Draft saved!");
      } else {
        const { slug } = await createPost(data);
        toast.success(status === "published" ? "Post published!" : "Draft saved!");
        if (status === "published") {
          router.push(`/article/${slug}`);
        } else {
          router.push("/admin/posts");
        }
      }
    } catch {
      toast.error("Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-xl font-bold text-white"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          {postId ? "Edit Post" : "New Post"}
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave("draft")}
            disabled={saving}
            className="flex items-center gap-2 px-3 py-2 text-sm text-[#888899] border border-white/10 rounded-lg hover:bg-white/[0.04] transition-colors disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Draft
          </button>
          <button
            onClick={() => handleSave("published")}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Publish
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <input
          type="text"
          placeholder="Post title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-transparent text-3xl font-bold text-white placeholder-white/20 outline-none border-none"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        />

        {/* Excerpt */}
        <textarea
          placeholder="Short excerpt (max 300 chars)..."
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          maxLength={300}
          rows={2}
          className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-sm text-[#888899] placeholder-white/20 outline-none resize-none focus:border-violet-500/50 transition-colors"
        />

        {/* Cover Image URL */}
        <input
          type="url"
          placeholder="Cover image URL (optional)..."
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-sm text-[#888899] placeholder-white/20 outline-none focus:border-violet-500/50 transition-colors"
        />

        {/* Tags */}
        <div>
          <p className="text-xs text-[#888899] uppercase tracking-wider mb-2">
            Tags
          </p>
          <div className="flex flex-wrap gap-2">
            {BUILT_IN_TAGS.map((tag) => (
              <button
                key={tag.slug}
                onClick={() => toggleTag(tag.slug)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  selectedTags.includes(tag.slug)
                    ? "bg-violet-600/30 border-violet-500/50 text-violet-300"
                    : "bg-white/[0.03] border-white/10 text-[#888899] hover:border-white/20"
                }`}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        </div>

        {/* XP Reward */}
        <div className="flex items-center gap-3">
          <label className="text-xs text-[#888899] uppercase tracking-wider shrink-0">
            XP Reward
          </label>
          <input
            type="number"
            min={10}
            max={500}
            step={10}
            value={xpReward}
            onChange={(e) => setXpReward(Number(e.target.value))}
            className="w-24 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-1.5 text-sm text-amber-400 text-center outline-none focus:border-violet-500/50"
          />
          <span className="text-xs text-[#888899]">XP awarded on read</span>
        </div>

        {/* BlockNote editor */}
        <div className="min-h-[500px] bg-white/[0.02] rounded-xl border border-white/[0.06] overflow-hidden">
          <BlockNoteEditorWrapper
            initialBlocks={initialData?.blocks}
            onChange={handleBlocksChange}
          />
        </div>

        {/* AI Summary */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span className="text-sm font-medium text-white">AI Summary</span>
              <span className="text-xs text-[#888899]">(shown at top of article)</span>
            </div>
            <button
              onClick={handleGenerateSummary}
              disabled={generatingSummary}
              className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 disabled:opacity-50 transition-colors"
            >
              {generatingSummary ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              Generate
            </button>
          </div>
          <textarea
            placeholder="AI-generated TL;DR will appear here, or write one manually..."
            value={aiSummary}
            onChange={(e) => setAiSummary(e.target.value)}
            rows={3}
            className="w-full bg-transparent text-sm text-[#888899] placeholder-white/20 outline-none resize-none"
          />
        </div>

        {/* Preview link */}
        {postId && (
          <div className="flex justify-end">
            <button
              onClick={() => router.push(`/article/${initialData?.title}`)}
              className="flex items-center gap-2 text-sm text-[#888899] hover:text-white transition-colors"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
