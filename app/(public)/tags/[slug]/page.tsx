import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFeed } from "@/lib/actions/post.actions";
import { getTagBySlug } from "@/lib/actions/tag.actions";
import { InfiniteScrollFeed } from "@/components/feed/InfiniteScrollFeed";
import { FeedCardSkeleton } from "@/components/feed/FeedCardSkeleton";
import { Suspense } from "react";
import { Hash } from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return { title: "Topic Not Found" };
  return {
    title: `#${tag.name} — KilobyteSpot`,
    description: `Articles tagged with #${tag.name}`,
  };
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  const [tag, { posts, hasMore }] = await Promise.all([
    getTagBySlug(slug),
    getFeed(1, slug),
  ]);

  if (!tag) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Tag header */}
      <div className="flex items-center gap-4 mb-8">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${tag.color}20` }}
        >
          <Hash className="w-6 h-6" style={{ color: tag.color }} />
        </div>
        <div>
          <h1
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            #{tag.name}
          </h1>
          <p className="text-sm text-[#888899]">
            {tag.postCount} article{tag.postCount !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Feed */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <FeedCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        {posts.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-[#888899]">No articles in #{tag.name} yet.</p>
          </div>
        ) : (
          <InfiniteScrollFeed
            initialPosts={posts}
            initialHasMore={hasMore}
            tag={slug}
          />
        )}
      </Suspense>
    </div>
  );
}
