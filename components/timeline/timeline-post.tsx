"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPostTypeLabel, getPostTypeIcon } from "./post-type-selector";
import type { TimelinePost, PostAttachment } from "@/types/timeline";

interface TimelinePostProps {
  post: TimelinePost;
  attachments?: PostAttachment[];
  showActions?: boolean;
  onDelete?: () => void;
}

export function TimelinePostCard({
  post,
  attachments = [],
  showActions = false,
  onDelete,
}: TimelinePostProps) {
  const [showMenu, setShowMenu] = useState(false);
  const Icon = getPostTypeIcon(post.post_type);

  const formattedDate = new Date(post.posted_at).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        {/* Header */}
        <div className="p-4 flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <Badge variant="secondary" className="text-xs">
                {getPostTypeLabel(post.post_type)}
              </Badge>
              <p className="text-xs text-gray-500 mt-1">{formattedDate}</p>
            </div>
          </div>

          {showActions && (
            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowMenu(!showMenu)}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>

              {showMenu && (
                <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  <Link href={`/posts/${post.id}/edit`}>
                    <button
                      type="button"
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                      onClick={() => setShowMenu(false)}
                    >
                      <Edit className="h-4 w-4" />
                      수정
                    </button>
                  </Link>
                  <button
                    type="button"
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    onClick={() => {
                      setShowMenu(false);
                      onDelete?.();
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    삭제
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Images */}
        {attachments.length > 0 && (
          <div className="grid grid-cols-2 gap-1">
            {attachments.slice(0, 4).map((attachment, index) => (
              <Link key={attachment.id} href={`/posts/${post.id}`}>
                <div className="relative aspect-square bg-gray-100">
                  <Image
                    src={attachment.storage_path}
                    alt={attachment.file_name}
                    fill
                    className="object-cover"
                  />
                  {index === 3 && attachments.length > 4 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-xl font-semibold">
                        +{attachments.length - 4}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Content */}
        {post.content && (
          <div className="p-4">
            <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
