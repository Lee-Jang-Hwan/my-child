"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useCurrentFamily } from "@/hooks/use-current-family";
import { useUpload } from "@/hooks/use-upload";
import { createChild, updateChild } from "@/actions/children";
import { generateFileName, generateStoragePath } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Upload } from "lucide-react";
import type { Child } from "@/types/child";

interface ChildFormProps {
  child?: Child;
  mode: 'create' | 'edit';
}

export function ChildForm({ child, mode }: ChildFormProps) {
  const router = useRouter();
  const { user } = useUser();
  const { family } = useCurrentFamily();
  const { uploadFile } = useUpload();

  const [name, setName] = useState(child?.name || "");
  const [birthDate, setBirthDate] = useState(child?.birth_date || "");
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>(child?.gender || '');
  const [notes, setNotes] = useState(child?.notes || "");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    child?.profile_image_path || null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드할 수 있습니다');
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('파일 크기는 2MB 이하여야 합니다');
      return;
    }

    setProfileImage(file);
    setProfileImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !family) {
      setError('사용자 또는 가족 정보를 찾을 수 없습니다');
      return;
    }

    if (!name.trim()) {
      setError('아이 이름을 입력해주세요');
      return;
    }

    if (!birthDate) {
      setError('생년월일을 입력해주세요');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let profileImagePath = child?.profile_image_path;

      // Upload profile image if new file selected
      if (profileImage) {
        const fileName = generateFileName(profileImage.name);
        const storagePath = generateStoragePath(
          family.id,
          child?.id || 'temp', // Will use temp for new children
          'profile',
          fileName
        );

        const uploadResult = await uploadFile(profileImage, storagePath);

        if (!uploadResult.success) {
          setError(uploadResult.error || '이미지 업로드에 실패했습니다');
          setLoading(false);
          return;
        }

        profileImagePath = uploadResult.path;
      }

      if (mode === 'create') {
        const result = await createChild({
          family_id: family.id,
          name: name.trim(),
          birth_date: birthDate,
          gender: gender || undefined,
          notes: notes.trim() || undefined,
          profile_image_path: profileImagePath,
          created_by: user.id,
        });

        if (!result.success) {
          setError(result.error || '아이 추가에 실패했습니다');
          setLoading(false);
          return;
        }

        router.push('/children');
      } else {
        if (!child) {
          setError('수정할 아이 정보를 찾을 수 없습니다');
          setLoading(false);
          return;
        }

        const result = await updateChild(child.id, {
          name: name.trim(),
          birth_date: birthDate,
          gender: gender || undefined,
          notes: notes.trim() || undefined,
          profile_image_path: profileImagePath,
        });

        if (!result.success) {
          setError(result.error || '아이 정보 수정에 실패했습니다');
          setLoading(false);
          return;
        }

        router.push(`/children/${child.id}`);
      }
    } catch (err: any) {
      console.error('Form submit error:', err);
      setError(err.message || '오류가 발생했습니다');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile Image */}
      <div className="flex flex-col items-center gap-4">
        <Avatar className="h-24 w-24">
          {profileImagePreview ? (
            <AvatarImage src={profileImagePreview} alt="프로필" />
          ) : null}
          <AvatarFallback className="bg-gray-100 text-gray-400">
            <Upload className="h-8 w-8" />
          </AvatarFallback>
        </Avatar>
        <Label htmlFor="profile-image" className="cursor-pointer">
          <Button type="button" variant="outline" size="sm" asChild>
            <span>
              프로필 사진 {mode === 'create' ? '추가' : '변경'}
            </span>
          </Button>
        </Label>
        <Input
          id="profile-image"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">
          이름 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="아이 이름을 입력하세요"
          required
        />
      </div>

      {/* Birth Date */}
      <div className="space-y-2">
        <Label htmlFor="birth-date">
          생년월일 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="birth-date"
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          required
        />
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <Label>성별</Label>
        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant={gender === 'male' ? 'default' : 'outline'}
            onClick={() => setGender('male')}
          >
            남아
          </Button>
          <Button
            type="button"
            variant={gender === 'female' ? 'default' : 'outline'}
            onClick={() => setGender('female')}
          >
            여아
          </Button>
          <Button
            type="button"
            variant={gender === 'other' ? 'default' : 'outline'}
            onClick={() => setGender('other')}
          >
            기타
          </Button>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">메모</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="아이에 대한 메모를 입력하세요"
          rows={3}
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
              {mode === 'create' ? '추가 중...' : '저장 중...'}
            </>
          ) : (
            mode === 'create' ? '아이 추가' : '저장'
          )}
        </Button>
      </div>
    </form>
  );
}
