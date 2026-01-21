"use client";

import { useState, useEffect, useCallback } from "react";
import { getTimelinePosts } from "@/actions/timeline";
import type { TimelinePost } from "@/types/timeline";

interface UseTimelineOptions {
  childId: string;
  limit?: number;
  autoLoad?: boolean;
}

interface UseTimelineReturn {
  posts: TimelinePost[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Hook for fetching and paginating timeline posts with infinite scroll support
 */
export function useTimeline({
  childId,
  limit = 20,
  autoLoad = true,
}: UseTimelineOptions): UseTimelineReturn {
  const [posts, setPosts] = useState<TimelinePost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // Initial load
  const loadInitial = useCallback(async () => {
    if (!childId) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getTimelinePosts(childId, { limit });

      if (!result.success) {
        setError(result.error || "타임라인을 불러오는데 실패했습니다");
        setPosts([]);
        setHasMore(false);
        return;
      }

      setPosts(result.data?.posts || []);
      setNextCursor(result.data?.nextCursor || null);
      setHasMore(result.data?.nextCursor !== null);
      setInitialLoadDone(true);
    } catch (err: any) {
      console.error("Load timeline error:", err);
      setError(err.message || "타임라인을 불러오는 중 오류가 발생했습니다");
      setPosts([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [childId, limit]);

  // Load more (pagination)
  const loadMore = useCallback(async () => {
    if (!childId || !hasMore || loading || !nextCursor) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getTimelinePosts(childId, {
        limit,
        cursor: nextCursor,
      });

      if (!result.success) {
        setError(result.error || "타임라인을 불러오는데 실패했습니다");
        return;
      }

      setPosts((prev) => [...prev, ...(result.data?.posts || [])]);
      setNextCursor(result.data?.nextCursor || null);
      setHasMore(result.data?.nextCursor !== null);
    } catch (err: any) {
      console.error("Load more timeline error:", err);
      setError(err.message || "타임라인을 불러오는 중 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  }, [childId, limit, nextCursor, hasMore, loading]);

  // Refresh (reload from beginning)
  const refresh = useCallback(async () => {
    setNextCursor(null);
    setInitialLoadDone(false);
    await loadInitial();
  }, [loadInitial]);

  // Auto-load on mount
  useEffect(() => {
    if (autoLoad && !initialLoadDone) {
      loadInitial();
    }
  }, [autoLoad, initialLoadDone, loadInitial]);

  return {
    posts,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
  };
}
