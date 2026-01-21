"use client";

import { useEffect, useRef } from "react";
import { useTimeline } from "@/hooks/use-timeline";
import { TimelinePostCard } from "./timeline-post";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { deletePost } from "@/actions/timeline";

interface TimelineListProps {
  childId: string;
  showActions?: boolean;
}

export function TimelineList({ childId, showActions = false }: TimelineListProps) {
  const { posts, loading, error, hasMore, loadMore, refresh } = useTimeline({
    childId,
  });

  const observerTarget = useRef<HTMLDivElement>(null);

  // Infinite scroll with Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore();
        }
      },
      { threshold: 0.5 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loading, loadMore]);

  const handleDelete = async (postId: string) => {
    if (!confirm("게시물을 삭제하시겠습니까?")) return;

    const result = await deletePost(postId);

    if (result.success) {
      refresh();
    } else {
      alert(result.error || "게시물 삭제에 실패했습니다");
    }
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Button onClick={refresh} className="mt-4" variant="outline">
          다시 시도
        </Button>
      </div>
    );
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-500">아직 게시물이 없습니다</p>
        <p className="text-sm text-gray-400 mt-1">
          첫 번째 순간을 기록해보세요
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <TimelinePostCard
          key={post.id}
          post={post}
          attachments={[]}
          showActions={showActions}
          onDelete={() => handleDelete(post.id)}
        />
      ))}

      {/* Loading indicator */}
      {loading && (
        <div className="text-center py-4">
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
        </div>
      )}

      {/* Intersection observer target */}
      {hasMore && <div ref={observerTarget} className="h-4" />}

      {/* End message */}
      {!hasMore && posts.length > 0 && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-400">모든 게시물을 확인했습니다</p>
        </div>
      )}
    </div>
  );
}
