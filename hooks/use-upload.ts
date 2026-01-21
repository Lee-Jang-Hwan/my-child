"use client";

import { useState } from "react";
import { validateFile } from "@/lib/validations";
import { uploadFile as uploadAction } from "@/actions/storage";

interface UploadProgress {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  url?: string;
  path?: string;
}

/**
 * Hook for file upload with progress tracking
 */
export function useUpload() {
  const [uploads, setUploads] = useState<Map<string, UploadProgress>>(new Map());

  /**
   * Resize image before upload
   */
  const resizeImage = async (file: File, maxWidth: number = 1920, maxHeight: number = 1920): Promise<File> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to create blob'));
              return;
            }

            const resizedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });

            resolve(resizedFile);
          },
          'image/jpeg',
          0.8 // 80% quality
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  /**
   * Upload single file
   */
  const uploadFile = async (
    file: File,
    path: string,
    resize: boolean = true
  ): Promise<{ success: boolean; url?: string; path?: string; error?: string }> => {
    const fileId = `${file.name}_${Date.now()}`;

    try {
      // Validate file
      validateFile(file);

      // Update progress: pending
      setUploads(prev => new Map(prev).set(fileId, {
        file,
        progress: 0,
        status: 'pending',
      }));

      // Resize if needed
      let fileToUpload = file;
      if (resize && file.type.startsWith('image/')) {
        setUploads(prev => new Map(prev).set(fileId, {
          file,
          progress: 10,
          status: 'uploading',
        }));

        fileToUpload = await resizeImage(file);
      }

      // Update progress: uploading
      setUploads(prev => new Map(prev).set(fileId, {
        file,
        progress: 30,
        status: 'uploading',
      }));

      // Upload
      const result = await uploadAction(fileToUpload, path);

      if (result.success) {
        // Update progress: success
        setUploads(prev => new Map(prev).set(fileId, {
          file,
          progress: 100,
          status: 'success',
          url: result.url,
          path: result.path,
        }));

        return { success: true, url: result.url, path: result.path };
      } else {
        // Update progress: error
        setUploads(prev => new Map(prev).set(fileId, {
          file,
          progress: 0,
          status: 'error',
          error: result.error,
        }));

        return { success: false, error: result.error };
      }
    } catch (error: any) {
      // Update progress: error
      setUploads(prev => new Map(prev).set(fileId, {
        file,
        progress: 0,
        status: 'error',
        error: error.message,
      }));

      return { success: false, error: error.message };
    }
  };

  /**
   * Upload multiple files
   */
  const uploadFiles = async (
    files: File[],
    pathGenerator: (file: File, index: number) => string,
    resize: boolean = true
  ): Promise<Array<{ success: boolean; url?: string; path?: string; error?: string }>> => {
    const results = await Promise.all(
      files.map((file, index) => uploadFile(file, pathGenerator(file, index), resize))
    );

    return results;
  };

  /**
   * Clear upload history
   */
  const clearUploads = () => {
    setUploads(new Map());
  };

  /**
   * Get upload progress for a file
   */
  const getProgress = (fileName: string): UploadProgress | undefined => {
    for (const [key, value] of uploads.entries()) {
      if (value.file.name === fileName) {
        return value;
      }
    }
    return undefined;
  };

  return {
    uploads: Array.from(uploads.values()),
    uploadFile,
    uploadFiles,
    clearUploads,
    getProgress,
    resizeImage,
  };
}
