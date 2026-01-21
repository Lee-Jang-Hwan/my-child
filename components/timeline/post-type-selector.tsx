"use client";

import { Camera, Ruler, Hospital, Syringe, StickyNote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PostType } from "@/types/timeline";

interface PostTypeSelectorProps {
  value: PostType;
  onChange: (type: PostType) => void;
}

const postTypeConfig: Record<PostType, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  photo: { label: "사진", icon: Camera },
  measurement: { label: "신체 측정", icon: Ruler },
  hospital: { label: "병원 방문", icon: Hospital },
  vaccination: { label: "예방접종", icon: Syringe },
  memo: { label: "메모", icon: StickyNote },
  milestone: { label: "이정표", icon: Star },
};

export function PostTypeSelector({ value, onChange }: PostTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-900">
        게시물 유형
      </label>
      <div className="grid grid-cols-3 gap-2">
        {(Object.entries(postTypeConfig) as [PostType, typeof postTypeConfig[PostType]][]).map(([type, config]) => {
          const Icon = config.icon;
          return (
            <Button
              key={type}
              type="button"
              variant={value === type ? "default" : "outline"}
              className="h-auto py-3 flex flex-col items-center gap-2"
              onClick={() => onChange(type)}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{config.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function getPostTypeLabel(type: PostType): string {
  return postTypeConfig[type]?.label || type;
}

export function getPostTypeIcon(type: PostType): React.ComponentType<{ className?: string }> {
  return postTypeConfig[type]?.icon || Camera;
}
