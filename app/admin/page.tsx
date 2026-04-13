export const dynamic = "force-dynamic";

import { getAdminPosts } from "@/lib/actions/post.actions";
import Link from "next/link";
import { FileText, Eye, Plus } from "lucide-react";

export default async function AdminDashboard() {
  const posts = await getAdminPosts();

  const published = posts.filter((p) => p.status === "published");
  const drafts = posts.filter((p) => p.status === "draft");
  const totalViews = posts.reduce((sum, p) => sum + p.viewCount, 0);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Dashboard
        </h1>
        <Link
          href="/admin/posts/new"
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Post
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={<FileText className="w-5 h-5 text-violet-400" />}
          label="Published"
          value={published.length}
        />
        <StatCard
          icon={<FileText className="w-5 h-5 text-[#888899]" />}
          label="Drafts"
          value={drafts.length}
        />
        <StatCard
          icon={<Eye className="w-5 h-5 text-blue-400" />}
          label="Total Views"
          value={totalViews.toLocaleString()}
        />
      </div>

      {/* Recent posts */}
      <div className="glass-card">
        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent Posts</h2>
          <Link
            href="/admin/posts"
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            View all
          </Link>
        </div>
        <div className="divide-y divide-white/[0.04]">
          {posts.slice(0, 8).map((post) => (
            <div
              key={post._id}
              className="flex items-center gap-3 p-4 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{post.title}</p>
                <p className="text-xs text-[#888899]">
                  {post.tags.slice(0, 3).map((t) => `#${t}`).join(" ")}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  post.status === "published"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-white/[0.06] text-[#888899]"
                }`}
              >
                {post.status}
              </span>
              <span className="text-xs text-[#888899]">
                {post.viewCount} views
              </span>
              <Link
                href={`/admin/posts/${post._id}/edit`}
                className="text-xs text-violet-400 hover:text-violet-300"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="glass-card p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-xs text-[#888899]">{label}</p>
        <p className="text-xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
