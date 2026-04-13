export const dynamic = "force-dynamic";

import { getAdminPosts } from "@/lib/actions/post.actions";
import Link from "next/link";
import { Plus, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminPostsPage() {
  const posts = await getAdminPosts();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Posts
        </h1>
        <Link
          href="/admin/posts/new"
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Post
        </Link>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3">
                Title
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3 hidden sm:table-cell">
                Tags
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3">
                Status
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3 hidden md:table-cell">
                Views
              </th>
              <th className="text-left text-xs font-semibold text-[#888899] uppercase tracking-wide px-4 py-3 hidden lg:table-cell">
                Date
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {posts.map((post) => (
              <tr
                key={post._id}
                className="hover:bg-white/[0.02] transition-colors"
              >
                <td className="px-4 py-3">
                  <p className="text-sm text-white font-medium truncate max-w-[200px]">
                    {post.title}
                  </p>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <div className="flex gap-1 flex-wrap">
                    {post.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      post.status === "published"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-white/[0.06] text-[#888899]"
                    }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="text-xs text-[#888899]">
                    {post.viewCount.toLocaleString()}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-xs text-[#888899]">
                    {formatDate(post.createdAt)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/posts/${post._id}/edit`}
                    className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {posts.length === 0 && (
          <div className="text-center py-16 text-[#888899]">
            <p className="text-sm">No posts yet.</p>
            <Link
              href="/admin/posts/new"
              className="mt-3 inline-flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300"
            >
              <Plus className="w-4 h-4" />
              Create your first post
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
