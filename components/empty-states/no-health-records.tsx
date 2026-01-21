"use client";

import { Activity } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

interface NoHealthRecordsProps {
  onAddRecord?: () => void;
}

export function NoHealthRecords({ onAddRecord }: NoHealthRecordsProps) {
  return (
    <EmptyState
      icon={Activity}
      title="건강 기록이 없습니다"
      description="신체 측정, 병원 방문, 예방접종 기록을 추가하세요."
      action={
        onAddRecord
          ? {
              label: "기록 추가하기",
              onClick: onAddRecord,
            }
          : undefined
      }
    />
  );
}
