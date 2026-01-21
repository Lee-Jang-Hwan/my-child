"use client";

import { useRouter } from "next/navigation";
import { Baby } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export function NoChildren() {
  const router = useRouter();

  return (
    <EmptyState
      icon={Baby}
      title="아이가 없습니다"
      description="첫 번째 아이를 등록하고 성장 기록을 시작하세요."
      action={{
        label: "아이 등록하기",
        onClick: () => router.push("/children/new"),
      }}
    />
  );
}
