"use server";

import { revalidatePath } from "next/cache";
import { createClerkSupabaseClient } from "@/lib/supabase/server";
import {
  createHealthRecordSchema,
  updateHealthRecordSchema,
  measurementDataSchema,
  hospitalVisitDataSchema,
  vaccinationDataSchema,
  medicationDataSchema,
} from "@/lib/validations";
import type {
  HealthRecord,
  HealthRecordType,
  CreateHealthRecordInput,
  UpdateHealthRecordInput,
  MeasurementData,
  HospitalVisitData,
  VaccinationData,
  MedicationData,
} from "@/types/health";

interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Validate health record data based on record type
 */
function validateHealthData(
  recordType: HealthRecordType,
  data: unknown
): MeasurementData | HospitalVisitData | VaccinationData | MedicationData {
  switch (recordType) {
    case "measurement":
      return measurementDataSchema.parse(data) as MeasurementData;
    case "hospital_visit":
      return hospitalVisitDataSchema.parse(data) as HospitalVisitData;
    case "vaccination":
      return vaccinationDataSchema.parse(data) as VaccinationData;
    case "medication":
      return medicationDataSchema.parse(data) as MedicationData;
    default:
      throw new Error("지원하지 않는 기록 유형입니다");
  }
}

/**
 * Create a new health record
 */
export async function createHealthRecord(
  input: CreateHealthRecordInput
): Promise<ActionResult<HealthRecord>> {
  try {
    const validated = createHealthRecordSchema.parse(input);
    const validatedData = validateHealthData(validated.record_type as HealthRecordType, validated.data);

    const supabase = await createClerkSupabaseClient();

    const { data: record, error } = await supabase
      .from("health_records")
      .insert({
        post_id: validated.post_id,
        record_type: validated.record_type,
        data: validatedData,
        recorded_at: validated.recorded_at,
      })
      .select()
      .single();

    if (error) {
      console.error("Create health record error:", error);
      return {
        success: false,
        error: "건강 기록 저장에 실패했습니다",
      };
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      data: record,
    };
  } catch (error: any) {
    console.error("Create health record error:", error);
    return {
      success: false,
      error: error.message || "건강 기록 저장 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get health record by post ID
 */
export async function getHealthRecordByPostId(
  postId: string
): Promise<ActionResult<HealthRecord>> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: record, error } = await supabase
      .from("health_records")
      .select("*")
      .eq("post_id", postId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return {
          success: true,
          data: undefined,
        };
      }
      console.error("Get health record error:", error);
      return {
        success: false,
        error: "건강 기록을 불러오는데 실패했습니다",
      };
    }

    return {
      success: true,
      data: record,
    };
  } catch (error: any) {
    console.error("Get health record error:", error);
    return {
      success: false,
      error: error.message || "건강 기록을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get all health records for a child
 */
export async function getHealthRecordsByChildId(
  childId: string,
  options: {
    recordType?: HealthRecordType;
    limit?: number;
    cursor?: string;
  } = {}
): Promise<ActionResult<{ records: (HealthRecord & { post: any })[]; nextCursor: string | null }>> {
  try {
    const supabase = await createClerkSupabaseClient();
    const limit = options.limit || 50;

    // First get posts for the child with health record types
    let postsQuery = supabase
      .from("timeline_posts")
      .select("id, child_id, content, post_type, posted_at")
      .eq("child_id", childId)
      .in("post_type", ["measurement", "hospital", "vaccination"])
      .order("posted_at", { ascending: false })
      .limit(limit + 1);

    if (options.cursor) {
      postsQuery = postsQuery.lt("posted_at", options.cursor);
    }

    const { data: posts, error: postsError } = await postsQuery;

    if (postsError) {
      console.error("Get posts error:", postsError);
      return {
        success: false,
        error: "게시물을 불러오는데 실패했습니다",
      };
    }

    if (!posts || posts.length === 0) {
      return {
        success: true,
        data: {
          records: [],
          nextCursor: null,
        },
      };
    }

    const postIds = posts.map((p) => p.id);

    // Get health records for these posts
    let recordsQuery = supabase
      .from("health_records")
      .select("*")
      .in("post_id", postIds);

    if (options.recordType) {
      recordsQuery = recordsQuery.eq("record_type", options.recordType);
    }

    const { data: records, error: recordsError } = await recordsQuery;

    if (recordsError) {
      console.error("Get health records error:", recordsError);
      return {
        success: false,
        error: "건강 기록을 불러오는데 실패했습니다",
      };
    }

    // Combine posts with their health records
    const recordsWithPosts = (records || []).map((record) => ({
      ...record,
      post: posts.find((p) => p.id === record.post_id),
    }));

    // Sort by recorded_at
    recordsWithPosts.sort(
      (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
    );

    const hasMore = posts.length > limit;
    const postsToReturn = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? postsToReturn[postsToReturn.length - 1].posted_at : null;

    return {
      success: true,
      data: {
        records: recordsWithPosts,
        nextCursor,
      },
    };
  } catch (error: any) {
    console.error("Get health records error:", error);
    return {
      success: false,
      error: error.message || "건강 기록을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get measurement history for growth chart
 */
export async function getMeasurementHistory(
  childId: string
): Promise<ActionResult<MeasurementData & { recorded_at: string }[]>> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get posts with measurement type
    const { data: posts, error: postsError } = await supabase
      .from("timeline_posts")
      .select("id, posted_at")
      .eq("child_id", childId)
      .eq("post_type", "measurement")
      .order("posted_at", { ascending: true });

    if (postsError) {
      console.error("Get posts error:", postsError);
      return {
        success: false,
        error: "게시물을 불러오는데 실패했습니다",
      };
    }

    if (!posts || posts.length === 0) {
      return {
        success: true,
        data: [],
      };
    }

    const postIds = posts.map((p) => p.id);

    // Get health records
    const { data: records, error: recordsError } = await supabase
      .from("health_records")
      .select("*")
      .in("post_id", postIds)
      .eq("record_type", "measurement")
      .order("recorded_at", { ascending: true });

    if (recordsError) {
      console.error("Get health records error:", recordsError);
      return {
        success: false,
        error: "건강 기록을 불러오는데 실패했습니다",
      };
    }

    const measurements = (records || []).map((record) => ({
      ...(record.data as MeasurementData),
      recorded_at: record.recorded_at,
    }));

    return {
      success: true,
      data: measurements,
    };
  } catch (error: any) {
    console.error("Get measurement history error:", error);
    return {
      success: false,
      error: error.message || "측정 기록을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get vaccination records
 */
export async function getVaccinationRecords(
  childId: string
): Promise<ActionResult<(VaccinationData & { recorded_at: string; id: string })[]>> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get posts with vaccination type
    const { data: posts, error: postsError } = await supabase
      .from("timeline_posts")
      .select("id")
      .eq("child_id", childId)
      .eq("post_type", "vaccination");

    if (postsError) {
      console.error("Get posts error:", postsError);
      return {
        success: false,
        error: "게시물을 불러오는데 실패했습니다",
      };
    }

    if (!posts || posts.length === 0) {
      return {
        success: true,
        data: [],
      };
    }

    const postIds = posts.map((p) => p.id);

    // Get health records
    const { data: records, error: recordsError } = await supabase
      .from("health_records")
      .select("*")
      .in("post_id", postIds)
      .eq("record_type", "vaccination")
      .order("recorded_at", { ascending: false });

    if (recordsError) {
      console.error("Get health records error:", recordsError);
      return {
        success: false,
        error: "건강 기록을 불러오는데 실패했습니다",
      };
    }

    const vaccinations = (records || []).map((record) => ({
      ...(record.data as VaccinationData),
      recorded_at: record.recorded_at,
      id: record.id,
    }));

    return {
      success: true,
      data: vaccinations,
    };
  } catch (error: any) {
    console.error("Get vaccination records error:", error);
    return {
      success: false,
      error: error.message || "예방접종 기록을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Update a health record
 */
export async function updateHealthRecord(
  recordId: string,
  input: UpdateHealthRecordInput & { record_type?: HealthRecordType }
): Promise<ActionResult<HealthRecord>> {
  try {
    const validated = updateHealthRecordSchema.parse(input);
    const supabase = await createClerkSupabaseClient();

    // If data is provided, validate it based on record type
    let validatedData = validated.data;
    if (validated.data && input.record_type) {
      validatedData = validateHealthData(input.record_type, validated.data);
    }

    const updatePayload: any = {
      updated_at: new Date().toISOString(),
    };

    if (validatedData) {
      updatePayload.data = validatedData;
    }

    if (validated.recorded_at) {
      updatePayload.recorded_at = validated.recorded_at;
    }

    const { data: record, error } = await supabase
      .from("health_records")
      .update(updatePayload)
      .eq("id", recordId)
      .select()
      .single();

    if (error) {
      console.error("Update health record error:", error);
      return {
        success: false,
        error: "건강 기록 수정에 실패했습니다",
      };
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      data: record,
    };
  } catch (error: any) {
    console.error("Update health record error:", error);
    return {
      success: false,
      error: error.message || "건강 기록 수정 중 오류가 발생했습니다",
    };
  }
}

/**
 * Delete a health record
 */
export async function deleteHealthRecord(recordId: string): Promise<ActionResult> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase
      .from("health_records")
      .delete()
      .eq("id", recordId);

    if (error) {
      console.error("Delete health record error:", error);
      return {
        success: false,
        error: "건강 기록 삭제에 실패했습니다",
      };
    }

    revalidatePath("/dashboard");

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("Delete health record error:", error);
    return {
      success: false,
      error: error.message || "건강 기록 삭제 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get latest measurement for a child
 */
export async function getLatestMeasurement(
  childId: string
): Promise<ActionResult<MeasurementData & { recorded_at: string } | null>> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get the latest measurement post
    const { data: post, error: postError } = await supabase
      .from("timeline_posts")
      .select("id")
      .eq("child_id", childId)
      .eq("post_type", "measurement")
      .order("posted_at", { ascending: false })
      .limit(1)
      .single();

    if (postError) {
      if (postError.code === "PGRST116") {
        return { success: true, data: null };
      }
      console.error("Get post error:", postError);
      return {
        success: false,
        error: "게시물을 불러오는데 실패했습니다",
      };
    }

    // Get the health record
    const { data: record, error: recordError } = await supabase
      .from("health_records")
      .select("*")
      .eq("post_id", post.id)
      .single();

    if (recordError) {
      if (recordError.code === "PGRST116") {
        return { success: true, data: null };
      }
      console.error("Get health record error:", recordError);
      return {
        success: false,
        error: "건강 기록을 불러오는데 실패했습니다",
      };
    }

    return {
      success: true,
      data: {
        ...(record.data as MeasurementData),
        recorded_at: record.recorded_at,
      },
    };
  } catch (error: any) {
    console.error("Get latest measurement error:", error);
    return {
      success: false,
      error: error.message || "측정 기록을 불러오는 중 오류가 발생했습니다",
    };
  }
}
