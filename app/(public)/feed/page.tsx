import { Metadata } from "next";
import { getFeed } from "@/lib/actions/post.actions";
import { getAllTags } from "@/lib/actions/tag.actions";
import { InfiniteScrollFeed } from "@/components/feed/InfiniteScrollFeed";
import { FeedCardSkeleton } from "@/components/feed/FeedCardSkeleton";
import { TagPill } from "@/components/shared/TagPill";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Feed — KilobyteSpot",
  description: "Your daily tech reading. Earn XP for every article you read.",
};

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const [{ posts, hasMore }, tags] = await Promise.all([
    getFeed(1),
    getAllTags(),
  ]);

  const featuredTags = tags.slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero header */}
      <div className="mb-8">
        <h1
          className="text-3xl md:text-4xl font-bold text-white mb-2"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          Your{" "}
          <span className="gradient-text">tech feed</span>
        </h1>
        <p className="text-[#888899] text-sm">
          Read articles. Earn XP. Level up. Join the community.
        </p>
      </div>

      {/* Quick tag filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        <TagPill slug="" name="all" className="opacity-100" />
        {featuredTags.map((tag) => (
          <TagPill
            key={tag.slug}
            slug={tag.slug}
            name={tag.name}
            color={tag.color}
          />
        ))}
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
            <div className="text-5xl mb-4">📡</div>
            <h2 className="text-lg font-semibold text-white mb-2">
              No posts yet
            </h2>
            <p className="text-sm text-[#888899]">
              Check back soon — the editors are writing.
            </p>
          </div>
        ) : (
          <InfiniteScrollFeed
            initialPosts={posts}
            initialHasMore={hasMore}
          />
        )}
      </Suspense>
    </div>
  );
}
