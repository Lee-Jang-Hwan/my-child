"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useCurrentFamily } from "@/hooks/use-current-family";
import { createPost } from "@/actions/timeline";
import { uploadFile } from "@/actions/storage";
import { generateFileName, generateStoragePath } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, StickyNote, Star, Calendar, Camera } from "lucide-react";
import { ChildSelector } from "@/components/children/child-selector";
import { PostTypeSelector } from "./post-type-selector";
import { PhotoUpload } from "./photo-upload";
import { MeasurementFormFields } from "./forms/measurement-form-fields";
import { HospitalFormFields } from "./forms/hospital-form-fields";
import { VaccinationFormFields } from "./forms/vaccination-form-fields";
import type { PostType } from "@/types/timeline";

interface PostFormProps {
  defaultChildId?: string;
  defaultType?: PostType;
  onSuccess?: () => void;
}

export function PostForm({ defaultChildId, defaultType = "photo", onSuccess }: PostFormProps) {
  const router = useRouter();
  const { user } = useUser();
  const { family } = useCurrentFamily();

  const [childId, setChildId] = useState(defaultChildId || "");
  const [postType, setPostType] = useState<PostType>(defaultType);
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memo & Milestone specific
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().split("T")[0]);

  const handleSuccess = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      router.push(`/children/${childId}`);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  // Handle photo/memo/milestone submissions
  const handleBasicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !family) {
      setError("사용자 또는 가족 정보를 찾을 수 없습니다");
      return;
    }

    if (!childId) {
      setError("아이를 선택해주세요");
      return;
    }

    // Validation based on type
    if (postType === "photo" && images.length === 0 && !content.trim()) {
      setError("사진을 추가하거나 내용을 입력해주세요");
      return;
    }

    if (postType === "memo" && !content.trim()) {
      setError("메모 내용을 입력해주세요");
      return;
    }

    if (postType === "milestone" && !milestoneTitle.trim()) {
      setError("이정표 제목을 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Upload images first (only for photo type)
      let attachments: any[] = [];
      if (postType === "photo" && images.length > 0) {
        attachments = await Promise.all(
          images.map(async (image) => {
            const fileName = generateFileName(image.name);
            const tempPostId = crypto.randomUUID();
            const storagePath = generateStoragePath(
              family.id,
              childId,
              "posts",
              fileName,
              tempPostId
            );

            const uploadResult = await uploadFile(image, storagePath);

            if (!uploadResult.success) {
              throw new Error(uploadResult.error || "이미지 업로드 실패");
            }

            return {
              storage_path: uploadResult.path!,
              file_name: fileName,
              file_size: image.size,
              mime_type: image.type,
            };
          })
        );
      }

      // Prepare content based on type
      let finalContent = content.trim() || undefined;
      if (postType === "milestone") {
        finalContent = milestoneTitle.trim() + (content.trim() ? `\n\n${content.trim()}` : "");
      }

      // Create post
      const result = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: finalContent,
        post_type: postType,
        posted_at: postType === "milestone" ? new Date(recordedDate).toISOString() : undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      if (!result.success) {
        setError(result.error || "게시물 작성에 실패했습니다");
        setLoading(false);
        return;
      }

      handleSuccess();
    } catch (err: any) {
      console.error("Form submit error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  // Check if we need to show the basic form (photo, memo, milestone)
  const isBasicForm = postType === "photo" || postType === "memo" || postType === "milestone";

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Child Selector */}
      {!defaultChildId && (
        <ChildSelector value={childId} onChange={setChildId} />
      )}

      {/* Post Type Selector */}
      <PostTypeSelector value={postType} onChange={setPostType} />

      {/* Type-specific forms */}
      {isBasicForm ? (
        <form onSubmit={handleBasicSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Photo Type */}
          {postType === "photo" && (
            <>
              <PhotoUpload
                images={images}
                onChange={setImages}
                disabled={loading}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500, color: '#111827' }}>
                  <Camera style={{ width: '16px', height: '16px' }} />
                  설명 (선택)
                </label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="사진에 대한 설명을 입력하세요"
                  rows={3}
                  disabled={loading}
                />
              </div>
            </>
          )}

          {/* Memo Type */}
          {postType === "memo" && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500, color: '#111827' }}>
                <StickyNote style={{ width: '16px', height: '16px' }} />
                메모 내용 <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="아이에 대한 메모를 자유롭게 작성해주세요"
                rows={5}
                disabled={loading}
                required
              />
            </div>
          )}

          {/* Milestone Type */}
          {postType === "milestone" && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Label htmlFor="milestone-date" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar style={{ width: '16px', height: '16px' }} />
                  날짜 <span style={{ color: '#ef4444' }}>*</span>
                </Label>
                <Input
                  id="milestone-date"
                  type="date"
                  value={recordedDate}
                  onChange={(e) => setRecordedDate(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 500, color: '#111827' }}>
                  <Star style={{ width: '16px', height: '16px' }} />
                  이정표 제목 <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <Input
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="예: 첫 걸음마, 첫 단어, 첫 이 등"
                  disabled={loading}
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 500, color: '#111827' }}>
                  상세 설명 (선택)
                </label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="이 순간에 대해 더 자세히 기록해보세요"
                  rows={3}
                  disabled={loading}
                />
              </div>
            </>
          )}

          {/* Error Message */}
          {error && (
            <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px' }}>
              <p style={{ fontSize: '14px', color: '#dc2626', margin: 0 }}>{error}</p>
            </div>
          )}

          {/* Submit Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              type="button"
              variant="outline"
              style={{ flex: 1 }}
              onClick={handleCancel}
              disabled={loading}
            >
              취소
            </Button>
            <Button type="submit" style={{ flex: 1 }} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  작성 중...
                </>
              ) : (
                "게시"
              )}
            </Button>
          </div>
        </form>
      ) : (
        /* Health-related forms */
        <>
          {!childId ? (
            <div style={{ padding: '16px', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: '6px' }}>
              <p style={{ fontSize: '14px', color: '#92400e', margin: 0 }}>먼저 아이를 선택해주세요</p>
            </div>
          ) : (
            <>
              {postType === "measurement" && (
                <MeasurementFormFields
                  childId={childId}
                  onSuccess={handleSuccess}
                  onCancel={handleCancel}
                />
              )}
              {postType === "hospital" && (
                <HospitalFormFields
                  childId={childId}
                  onSuccess={handleSuccess}
                  onCancel={handleCancel}
                />
              )}
              {postType === "vaccination" && (
                <VaccinationFormFields
                  childId={childId}
                  onSuccess={handleSuccess}
                  onCancel={handleCancel}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
