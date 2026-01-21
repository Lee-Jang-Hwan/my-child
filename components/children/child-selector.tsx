"use client";

import { useChildren } from "@/hooks/use-children";
import { Button } from "@/components/ui/button";
import { Baby } from "lucide-react";

interface ChildSelectorProps {
  value?: string;
  onChange: (childId: string) => void;
  className?: string;
}

export function ChildSelector({ value, onChange, className }: ChildSelectorProps) {
  const { children, loading } = useChildren();

  if (loading) {
    return (
      <div className={className}>
        <p className="text-sm text-gray-500">아이 목록 불러오는 중...</p>
      </div>
    );
  }

  if (children.length === 0) {
    return (
      <div className={className}>
        <p className="text-sm text-gray-500">등록된 아이가 없습니다</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-900 mb-2">
        아이 선택
      </label>
      <div className="grid grid-cols-2 gap-2">
        {children.map((child) => (
          <Button
            key={child.id}
            type="button"
            variant={value === child.id ? "default" : "outline"}
            className="h-auto py-3 flex flex-col items-center gap-2"
            onClick={() => onChange(child.id)}
          >
            <Baby className="h-5 w-5" />
            <span className="text-sm font-medium">{child.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
