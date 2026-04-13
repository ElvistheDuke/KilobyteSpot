"use client";

import { useState } from "react";
import { seedTags } from "@/lib/actions/tag.actions";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

export function SeedTagsButton() {
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    try {
      await seedTags();
      toast.success("Tags seeded successfully!");
      window.location.reload();
    } catch {
      toast.error("Failed to seed tags");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSeed}
      disabled={loading}
      className="flex items-center gap-2 px-3 py-2 text-sm border border-white/10 rounded-lg text-[#888899] hover:text-white hover:bg-white/[0.04] transition-colors disabled:opacity-50"
    >
      <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
      Seed Built-in Tags
    </button>
  );
}
