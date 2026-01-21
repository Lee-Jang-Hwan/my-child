"use client";

import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

interface NoFamilyMembersProps {
  onInvite?: () => void;
}

export function NoFamilyMembers({ onInvite }: NoFamilyMembersProps) {
  return (
    <EmptyState
      icon={Users}
      title="가족 멤버가 없습니다"
      description="가족을 초대하여 함께 아이의 성장을 기록하세요."
      action={
        onInvite
          ? {
              label: "가족 초대하기",
              onClick: onInvite,
            }
          : undefined
      }
    />
  );
}
