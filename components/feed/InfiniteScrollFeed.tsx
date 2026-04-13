"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getFeed } from "@/lib/actions/post.actions";
import { FeedPost } from "@/types";
import { FeedCard } from "./FeedCard";
import { FeedCardSkeleton } from "./FeedCardSkeleton";

interface InfiniteScrollFeedProps {
  initialPosts: FeedPost[];
  initialHasMore: boolean;
  tag?: string;
}

export function InfiniteScrollFeed({
  initialPosts,
  initialHasMore,
  tag,
}: InfiniteScrollFeedProps) {
  const [posts, setPosts] = useState<FeedPost[]>(initialPosts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const { posts: newPosts, hasMore: newHasMore } = await getFeed(nextPage, tag);
      setPosts((prev) => [...prev, ...newPosts]);
      setHasMore(newHasMore);
      setPage(nextPage);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, tag]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts.map((post) => (
          <FeedCard key={post._id} post={post} />
        ))}
      </div>

      {/* Loader sentinel */}
      <div ref={loaderRef} className="py-8">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <FeedCardSkeleton key={i} />
            ))}
          </div>
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-center text-sm text-[#888899] py-4">
            You&apos;ve reached the end 🎉
          </p>
        )}
      </div>
    </>
  );
}
