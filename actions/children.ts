"use server";

import { revalidatePath } from "next/cache";
import { createClerkSupabaseClient } from "@/lib/supabase/server";
import { createChildSchema, updateChildSchema } from "@/lib/validations";
import type { Child, CreateChildInput, UpdateChildInput } from "@/types/child";

/**
 * 새로운 아이 생성
 */
export async function createChild(input: CreateChildInput): Promise<{ success: boolean; child?: Child; error?: string }> {
  try {
    // Validation
    const validated = createChildSchema.parse(input);

    const supabase = await createClerkSupabaseClient();

    const { data: child, error } = await supabase
      .from("children")
      .insert({
        family_id: validated.family_id,
        name: validated.name,
        birth_date: validated.birth_date,
        gender: validated.gender,
        profile_image_path: validated.profile_image_path,
        notes: validated.notes,
        created_by: validated.created_by,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create child:", error);
      return { success: false, error: "아이 생성에 실패했습니다" };
    }

    revalidatePath("/children");
    revalidatePath("/dashboard");
    return { success: true, child };
  } catch (error) {
    console.error("Create child error:", error);
    return { success: false, error: "아이 생성 중 오류가 발생했습니다" };
  }
}

/**
 * 아이 정보 수정
 */
export async function updateChild(childId: string, input: UpdateChildInput): Promise<{ success: boolean; child?: Child; error?: string }> {
  try {
    // Validation
    const validated = updateChildSchema.parse(input);

    const supabase = await createClerkSupabaseClient();

    const updateData: any = {
      ...validated,
      updated_at: new Date().toISOString(),
    };

    const { data: child, error } = await supabase
      .from("children")
      .update(updateData)
      .eq("id", childId)
      .select()
      .single();

    if (error) {
      console.error("Failed to update child:", error);
      return { success: false, error: "아이 정보 수정에 실패했습니다" };
    }

    revalidatePath("/children");
    revalidatePath(`/children/${childId}`);
    revalidatePath("/dashboard");
    return { success: true, child };
  } catch (error) {
    console.error("Update child error:", error);
    return { success: false, error: "아이 정보 수정 중 오류가 발생했습니다" };
  }
}

/**
 * 아이 삭제 (소유자만 가능)
 */
export async function deleteChild(childId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase
      .from("children")
      .delete()
      .eq("id", childId);

    if (error) {
      console.error("Failed to delete child:", error);
      return { success: false, error: "아이 삭제에 실패했습니다" };
    }

    revalidatePath("/children");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Delete child error:", error);
    return { success: false, error: "아이 삭제 중 오류가 발생했습니다" };
  }
}

/**
 * 가족의 모든 아이 조회
 */
export async function getChildrenByFamily(familyId: string): Promise<{ success: boolean; children?: Child[]; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: children, error } = await supabase
      .from("children")
      .select("*")
      .eq("family_id", familyId)
      .order("birth_date", { ascending: false });

    if (error) {
      console.error("Failed to get children:", error);
      return { success: false, error: "아이 목록 조회에 실패했습니다" };
    }

    return { success: true, children: children || [] };
  } catch (error) {
    console.error("Get children error:", error);
    return { success: false, error: "아이 목록 조회 중 오류가 발생했습니다" };
  }
}

/**
 * 아이 상세 정보 조회
 */
export async function getChildById(childId: string): Promise<{ success: boolean; child?: Child; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: child, error } = await supabase
      .from("children")
      .select("*")
      .eq("id", childId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: "아이를 찾을 수 없습니다" };
      }
      console.error("Failed to get child:", error);
      return { success: false, error: "아이 정보 조회에 실패했습니다" };
    }

    return { success: true, child };
  } catch (error) {
    console.error("Get child error:", error);
    return { success: false, error: "아이 정보 조회 중 오류가 발생했습니다" };
  }
}
