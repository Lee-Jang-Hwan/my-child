"use server";

import { revalidatePath } from "next/cache";
import { createClerkSupabaseClient } from "@/lib/supabase/server";
import { getServiceRoleClient } from "@/lib/supabase/service-role";
import { createFamilySchema, inviteMemberSchema } from "@/lib/validations";
import type { Family, FamilyMember, FamilyWithMembers, CreateFamilyInput, InviteMemberInput, FamilyInvitation, CreateInvitationInput } from "@/types/family";

/**
 * 새로운 가족 생성
 * NOTE: Uses service role to bypass RLS for initial family creation
 */
export async function createFamily(input: CreateFamilyInput): Promise<{ success: boolean; family?: Family; error?: string }> {
  try {
    // Validation
    const validated = createFamilySchema.parse(input);

    // Use service role client to bypass RLS for initial family + member creation
    // This is necessary because the user doesn't have any family_members record yet
    const supabase = getServiceRoleClient();

    // Create family
    const { data: family, error: familyError } = await supabase
      .from("families")
      .insert({
        name: validated.name,
        owner_clerk_id: validated.owner_clerk_id,
      })
      .select()
      .single();

    if (familyError) {
      console.error("Failed to create family:", familyError);
      return { success: false, error: "가족 생성에 실패했습니다" };
    }

    // Create family member record for owner
    const { error: memberError } = await supabase
      .from("family_members")
      .insert({
        family_id: family.id,
        clerk_id: validated.owner_clerk_id,
        role: 'owner',
      });

    if (memberError) {
      console.error("Failed to create family member:", memberError);
      // Rollback: delete the family
      await supabase.from("families").delete().eq("id", family.id);
      return { success: false, error: "가족 멤버 생성에 실패했습니다" };
    }

    revalidatePath("/");
    return { success: true, family };
  } catch (error) {
    console.error("Create family error:", error);
    return { success: false, error: "가족 생성 중 오류가 발생했습니다" };
  }
}

/**
 * 소유자 Clerk ID로 가족 조회
 * NOTE: Uses service role to bypass RLS for reliable family lookup
 */
export async function getFamilyByOwner(ownerClerkId: string): Promise<{ success: boolean; family?: FamilyWithMembers; error?: string }> {
  try {
    // Use service role for reliable lookup (RLS can cause issues with self-referencing policies)
    const supabase = getServiceRoleClient();

    const { data: family, error: familyError } = await supabase
      .from("families")
      .select(`
        *,
        family_members(*)
      `)
      .eq("owner_clerk_id", ownerClerkId)
      .single();

    if (familyError) {
      if (familyError.code === 'PGRST116') {
        // No rows returned
        return { success: true, family: undefined };
      }
      console.error("Failed to get family:", familyError);
      return { success: false, error: "가족 조회에 실패했습니다" };
    }

    return { success: true, family };
  } catch (error) {
    console.error("Get family error:", error);
    return { success: false, error: "가족 조회 중 오류가 발생했습니다" };
  }
}

/**
 * 사용자가 속한 가족 조회 (멤버로서)
 * NOTE: Uses service role to bypass RLS for reliable family lookup
 */
export async function getFamilyByMember(clerkId: string): Promise<{ success: boolean; family?: FamilyWithMembers; error?: string }> {
  try {
    // Use service role for reliable lookup
    const supabase = getServiceRoleClient();

    // Get family_member record first
    const { data: memberRecord, error: memberError } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("clerk_id", clerkId)
      .single();

    if (memberError) {
      if (memberError.code === 'PGRST116') {
        return { success: true, family: undefined };
      }
      console.error("Failed to get family member:", memberError);
      return { success: false, error: "가족 멤버 조회에 실패했습니다" };
    }

    // Get family with all members
    const { data: family, error: familyError } = await supabase
      .from("families")
      .select(`
        *,
        family_members(*)
      `)
      .eq("id", memberRecord.family_id)
      .single();

    if (familyError) {
      console.error("Failed to get family:", familyError);
      return { success: false, error: "가족 조회에 실패했습니다" };
    }

    return { success: true, family };
  } catch (error) {
    console.error("Get family by member error:", error);
    return { success: false, error: "가족 조회 중 오류가 발생했습니다" };
  }
}

/**
 * 가족 멤버 초대
 */
export async function inviteMember(input: InviteMemberInput): Promise<{ success: boolean; member?: FamilyMember; error?: string }> {
  try {
    // Validation
    const validated = inviteMemberSchema.parse(input);

    const supabase = await createClerkSupabaseClient();

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from("family_members")
      .select("id")
      .eq("family_id", validated.family_id)
      .eq("clerk_id", validated.clerk_id)
      .single();

    if (existingMember) {
      return { success: false, error: "이미 가족 멤버입니다" };
    }

    // Add member
    const { data: member, error: memberError } = await supabase
      .from("family_members")
      .insert({
        family_id: validated.family_id,
        clerk_id: validated.clerk_id,
        role: validated.role,
        invited_by: validated.invited_by,
      })
      .select()
      .single();

    if (memberError) {
      console.error("Failed to invite member:", memberError);
      return { success: false, error: "멤버 초대에 실패했습니다" };
    }

    revalidatePath("/family");
    return { success: true, member };
  } catch (error) {
    console.error("Invite member error:", error);
    return { success: false, error: "멤버 초대 중 오류가 발생했습니다" };
  }
}

/**
 * 가족 멤버 제거
 */
export async function removeMember(familyId: string, clerkId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Check if user is owner (cannot remove owner)
    const { data: family } = await supabase
      .from("families")
      .select("owner_clerk_id")
      .eq("id", familyId)
      .single();

    if (family?.owner_clerk_id === clerkId) {
      return { success: false, error: "소유자는 제거할 수 없습니다" };
    }

    const { error } = await supabase
      .from("family_members")
      .delete()
      .eq("family_id", familyId)
      .eq("clerk_id", clerkId);

    if (error) {
      console.error("Failed to remove member:", error);
      return { success: false, error: "멤버 제거에 실패했습니다" };
    }

    revalidatePath("/family");
    return { success: true };
  } catch (error) {
    console.error("Remove member error:", error);
    return { success: false, error: "멤버 제거 중 오류가 발생했습니다" };
  }
}

/**
 * 가족 멤버 목록 조회
 */
export async function getFamilyMembers(familyId: string): Promise<{ success: boolean; members?: FamilyMember[]; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: members, error } = await supabase
      .from("family_members")
      .select("*")
      .eq("family_id", familyId)
      .order("joined_at", { ascending: true });

    if (error) {
      console.error("Failed to get family members:", error);
      return { success: false, error: "가족 멤버 조회에 실패했습니다" };
    }

    return { success: true, members };
  } catch (error) {
    console.error("Get family members error:", error);
    return { success: false, error: "가족 멤버 조회 중 오류가 발생했습니다" };
  }
}

/**
 * 가족 정보 업데이트
 */
export async function updateFamily(familyId: string, name: string): Promise<{ success: boolean; family?: Family; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: family, error } = await supabase
      .from("families")
      .update({ name, updated_at: new Date().toISOString() })
      .eq("id", familyId)
      .select()
      .single();

    if (error) {
      console.error("Failed to update family:", error);
      return { success: false, error: "가족 정보 업데이트에 실패했습니다" };
    }

    revalidatePath("/family");
    return { success: true, family };
  } catch (error) {
    console.error("Update family error:", error);
    return { success: false, error: "가족 정보 업데이트 중 오류가 발생했습니다" };
  }
}

/**
 * 초대 생성 (이메일 기반)
 */
export async function createInvitation(input: CreateInvitationInput): Promise<{ success: boolean; invitation?: FamilyInvitation; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Generate unique token
    const token = crypto.randomUUID();

    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data: invitation, error } = await supabase
      .from("family_invitations")
      .insert({
        family_id: input.family_id,
        email: input.email,
        role: input.role,
        token,
        invited_by: input.invited_by,
        expires_at: expiresAt.toISOString(),
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create invitation:", error);
      return { success: false, error: "초대 생성에 실패했습니다" };
    }

    revalidatePath("/family");
    return { success: true, invitation };
  } catch (error) {
    console.error("Create invitation error:", error);
    return { success: false, error: "초대 생성 중 오류가 발생했습니다" };
  }
}

/**
 * 초대 목록 조회
 */
export async function getInvitations(familyId: string): Promise<{ success: boolean; invitations?: FamilyInvitation[]; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: invitations, error } = await supabase
      .from("family_invitations")
      .select("*")
      .eq("family_id", familyId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to get invitations:", error);
      return { success: false, error: "초대 목록 조회에 실패했습니다" };
    }

    return { success: true, invitations };
  } catch (error) {
    console.error("Get invitations error:", error);
    return { success: false, error: "초대 목록 조회 중 오류가 발생했습니다" };
  }
}

/**
 * 초대 취소/삭제
 */
export async function cancelInvitation(invitationId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase
      .from("family_invitations")
      .delete()
      .eq("id", invitationId);

    if (error) {
      console.error("Failed to cancel invitation:", error);
      return { success: false, error: "초대 취소에 실패했습니다" };
    }

    revalidatePath("/family");
    return { success: true };
  } catch (error) {
    console.error("Cancel invitation error:", error);
    return { success: false, error: "초대 취소 중 오류가 발생했습니다" };
  }
}

/**
 * 초대 수락
 */
export async function acceptInvitation(token: string, clerkId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get invitation
    const { data: invitation, error: invitationError } = await supabase
      .from("family_invitations")
      .select("*")
      .eq("token", token)
      .eq("status", "pending")
      .single();

    if (invitationError || !invitation) {
      return { success: false, error: "유효하지 않은 초대입니다" };
    }

    // Check if expired
    if (new Date(invitation.expires_at) < new Date()) {
      await supabase
        .from("family_invitations")
        .update({ status: "expired" })
        .eq("id", invitation.id);
      return { success: false, error: "초대가 만료되었습니다" };
    }

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from("family_members")
      .select("id")
      .eq("family_id", invitation.family_id)
      .eq("clerk_id", clerkId)
      .single();

    if (existingMember) {
      return { success: false, error: "이미 가족 멤버입니다" };
    }

    // Add member
    const { error: memberError } = await supabase
      .from("family_members")
      .insert({
        family_id: invitation.family_id,
        clerk_id: clerkId,
        role: invitation.role,
        invited_by: invitation.invited_by,
      });

    if (memberError) {
      console.error("Failed to add member:", memberError);
      return { success: false, error: "멤버 추가에 실패했습니다" };
    }

    // Update invitation status
    await supabase
      .from("family_invitations")
      .update({ status: "accepted" })
      .eq("id", invitation.id);

    revalidatePath("/family");
    return { success: true };
  } catch (error) {
    console.error("Accept invitation error:", error);
    return { success: false, error: "초대 수락 중 오류가 발생했습니다" };
  }
}
