"use client";

import { useState, useRef } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useUpload } from "@/hooks/use-upload";

interface PhotoUploadProps {
  images: File[];
  onChange: (images: File[]) => void;
  maxImages?: number;
  disabled?: boolean;
}

export function PhotoUpload({
  images,
  onChange,
  maxImages = 10,
  disabled = false,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const { resizeImage } = useUpload();
  const [processing, setProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = maxImages - images.length;
    const filesToAdd = files.slice(0, remainingSlots);

    if (filesToAdd.length === 0) {
      alert(`최대 ${maxImages}장까지 업로드할 수 있습니다`);
      return;
    }

    setProcessing(true);

    try {
      // Resize images
      const resizedImages = await Promise.all(
        filesToAdd.map(async (file) => {
          try {
            return await resizeImage(file);
          } catch (error) {
            console.error("Image resize error:", error);
            return file; // Fallback to original if resize fails
          }
        })
      );

      // Create previews
      const newPreviews = await Promise.all(
        resizedImages.map((file) => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        })
      );

      onChange([...images, ...resizedImages]);
      setPreviews([...previews, ...newPreviews]);
    } catch (error) {
      console.error("File processing error:", error);
      alert("이미지 처리 중 오류가 발생했습니다");
    } finally {
      setProcessing(false);
      // Reset input
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleRemove = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    onChange(newImages);
    setPreviews(newPreviews);
  };

  const handleSelectClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-900">
        사진 ({images.length}/{maxImages})
      </label>

      {/* Preview Grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {previews.map((preview, index) => (
            <div key={index} className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <Image
                src={preview}
                alt={`Preview ${index + 1}`}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                disabled={disabled}
                className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {images.length < maxImages && (
        <Button
          type="button"
          variant="outline"
          onClick={handleSelectClick}
          disabled={disabled || processing}
          className="w-full"
        >
          {processing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              처리 중...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              사진 추가
            </>
          )}
        </Button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled || processing}
      />

      {images.length >= maxImages && (
        <p className="text-xs text-gray-500">
          최대 {maxImages}장까지 업로드할 수 있습니다
        </p>
      )}
    </div>
  );
}
