"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePost } from "@/actions/timeline";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { PostTypeSelector } from "./post-type-selector";
import type { TimelinePost, PostAttachment, PostType } from "@/types/timeline";

interface PostEditFormProps {
  post: TimelinePost;
  attachments: PostAttachment[];
}

export function PostEditForm({ post, attachments }: PostEditFormProps) {
  const router = useRouter();

  const [postType, setPostType] = useState<PostType>(post.post_type);
  const [content, setContent] = useState(post.content || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const result = await updatePost(post.id, {
        content: content.trim() || undefined,
        post_type: postType,
      });

      if (!result.success) {
        setError(result.error || "게시물 수정에 실패했습니다");
        setLoading(false);
        return;
      }

      router.push(`/posts/${post.id}`);
    } catch (err: any) {
      console.error("Form submit error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Post Type Selector */}
      <PostTypeSelector value={postType} onChange={setPostType} />

      {/* Attachments (read-only display) */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-900">
            첨부된 사진 ({attachments.length}장)
          </label>
          <p className="text-xs text-gray-500">
            사진은 수정할 수 없습니다. 수정하려면 게시물을 삭제하고 다시 작성해주세요.
          </p>
        </div>
      )}

      {/* Content */}
      <div className="space-y-2">
        <label htmlFor="content" className="block text-sm font-medium text-gray-900">
          내용
        </label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="아이의 순간을 기록해보세요"
          rows={5}
          disabled={loading}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => router.back()}
          disabled={loading}
        >
          취소
        </Button>
        <Button type="submit" className="flex-1" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              저장 중...
            </>
          ) : (
            "저장"
          )}
        </Button>
      </div>
    </form>
  );
}
