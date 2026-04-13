export const dynamic = "force-dynamic";

import { getAllTags } from "@/lib/actions/tag.actions";
import { SeedTagsButton } from "./SeedTagsButton";

export default async function AdminTagsPage() {
  const tags = await getAllTags();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Tags
        </h1>
        <SeedTagsButton />
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3">
                Name
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3">
                Slug
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3">
                Posts
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {tags.map((tag) => (
              <tr key={tag._id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: tag.color }}
                    />
                    <span className="text-sm text-white">{tag.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-[#888899] font-mono">
                    #{tag.slug}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-[#888899]">{tag.postCount}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tags.length === 0 && (
          <div className="text-center py-10 text-[#888899]">
            <p className="text-sm mb-3">No tags yet.</p>
            <SeedTagsButton />
          </div>
        )}
      </div>
    </div>
  );
}
