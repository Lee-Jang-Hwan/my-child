"use server";

import { createClerkSupabaseClient } from "@/lib/supabase/server";

/**
 * 파일 업로드
 * @param file - File object
 * @param path - Storage path (e.g., "families/{family_id}/children/{child_id}/profile/{filename}")
 */
export async function uploadFile(
  file: File,
  path: string
): Promise<{ success: boolean; path?: string; url?: string; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const { data, error } = await supabase.storage
      .from("uploads")
      .upload(path, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error("Failed to upload file:", error);
      return { success: false, error: "파일 업로드에 실패했습니다" };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("uploads")
      .getPublicUrl(data.path);

    return {
      success: true,
      path: data.path,
      url: urlData.publicUrl,
    };
  } catch (error) {
    console.error("Upload file error:", error);
    return { success: false, error: "파일 업로드 중 오류가 발생했습니다" };
  }
}

/**
 * 파일 삭제
 * @param path - Storage path
 */
export async function deleteFile(path: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase.storage
      .from("uploads")
      .remove([path]);

    if (error) {
      console.error("Failed to delete file:", error);
      return { success: false, error: "파일 삭제에 실패했습니다" };
    }

    return { success: true };
  } catch (error) {
    console.error("Delete file error:", error);
    return { success: false, error: "파일 삭제 중 오류가 발생했습니다" };
  }
}

/**
 * 여러 파일 삭제
 * @param paths - Array of storage paths
 */
export async function deleteFiles(paths: string[]): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase.storage
      .from("uploads")
      .remove(paths);

    if (error) {
      console.error("Failed to delete files:", error);
      return { success: false, error: "파일 삭제에 실패했습니다" };
    }

    return { success: true };
  } catch (error) {
    console.error("Delete files error:", error);
    return { success: false, error: "파일 삭제 중 오류가 발생했습니다" };
  }
}

/**
 * 파일 URL 가져오기
 * @param path - Storage path
 */
export async function getFileUrl(path: string): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data } = supabase.storage
      .from("uploads")
      .getPublicUrl(path);

    return {
      success: true,
      url: data.publicUrl,
    };
  } catch (error) {
    console.error("Get file URL error:", error);
    return { success: false, error: "파일 URL 가져오기 중 오류가 발생했습니다" };
  }
}
