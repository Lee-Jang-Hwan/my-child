"use client";

import { useRouter } from "next/navigation";
import { ImageIcon } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

interface NoPostsProps {
  childId?: string;
}

export function NoPosts({ childId }: NoPostsProps) {
  const router = useRouter();

  return (
    <EmptyState
      icon={ImageIcon}
      title="게시물이 없습니다"
      description="첫 번째 게시물을 작성하고 소중한 순간을 기록하세요."
      action={
        childId
          ? {
              label: "게시물 작성하기",
              onClick: () => router.push(`/posts/new?childId=${childId}`),
            }
          : undefined
      }
    />
  );
}
