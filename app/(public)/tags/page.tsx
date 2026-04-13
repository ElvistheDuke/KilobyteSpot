import { Metadata } from "next";
import Link from "next/link";
import { getAllTags } from "@/lib/actions/tag.actions";
import { Hash } from "lucide-react";

export const metadata: Metadata = {
  title: "Topics — KilobyteSpot",
};

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const tags = await getAllTags();

  const categories = [
    {
      label: "Dev & Programming",
      slugs: ["javascript", "python", "rust", "webdev", "backend", "devops", "ai-ml"],
    },
    {
      label: "Gaming & Esports",
      slugs: ["gaming", "esports", "game-dev", "indie-games"],
    },
    {
      label: "Tech Culture & News",
      slugs: ["industry", "startups", "open-source", "tech-trends", "opinions"],
    },
    {
      label: "Tools & Productivity",
      slugs: ["tools", "terminal", "workflow", "productivity"],
    },
  ];

  const tagMap = Object.fromEntries(tags.map((t) => [t.slug, t]));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1
          className="text-3xl font-bold text-white mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Browse Topics
        </h1>
        <p className="text-[#888899] text-sm">
          Explore content by category.
        </p>
      </div>

      <div className="space-y-10">
        {categories.map((cat) => {
          const catTags = cat.slugs.map((s) => tagMap[s]).filter(Boolean);
          if (!catTags.length) return null;

          return (
            <section key={cat.label}>
              <h2 className="text-sm font-semibold text-[#888899] uppercase tracking-wider mb-4">
                {cat.label}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {catTags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/tags/${tag.slug}`}
                    className="glass-card-hover p-4 flex items-center gap-3"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${tag.color}20` }}
                    >
                      <Hash
                        className="w-4 h-4"
                        style={{ color: tag.color }}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {tag.name}
                      </p>
                      <p className="text-xs text-[#888899]">
                        {tag.postCount} post{tag.postCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
