"use server";

import { revalidatePath } from "next/cache";
import { createClerkSupabaseClient } from "@/lib/supabase/server";
import { createPostSchema, updatePostSchema } from "@/lib/validations";
import type { TimelinePost, PostAttachment, CreatePostInput, UpdatePostInput } from "@/types/timeline";

interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Create a new timeline post with attachments
 */
export async function createPost(
  input: CreatePostInput
): Promise<ActionResult<TimelinePost>> {
  try {
    const validated = createPostSchema.parse(input);
    const supabase = await createClerkSupabaseClient();

    // Create post
    const { data: post, error: postError } = await supabase
      .from("timeline_posts")
      .insert({
        child_id: validated.child_id,
        author_clerk_id: validated.author_clerk_id,
        content: validated.content,
        post_type: validated.post_type,
        posted_at: validated.posted_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (postError) {
      console.error("Create post error:", postError);
      return {
        success: false,
        error: "게시물 작성에 실패했습니다",
      };
    }

    // Create attachments if any
    if (validated.attachments && validated.attachments.length > 0) {
      const attachmentsToInsert = validated.attachments.map((attachment, index) => ({
        post_id: post.id,
        storage_path: attachment.storage_path,
        file_name: attachment.file_name,
        file_size: attachment.file_size,
        mime_type: attachment.mime_type,
        display_order: index,
      }));

      const { error: attachmentError } = await supabase
        .from("post_attachments")
        .insert(attachmentsToInsert);

      if (attachmentError) {
        console.error("Create attachments error:", attachmentError);
        // Try to delete the post if attachments failed
        await supabase.from("timeline_posts").delete().eq("id", post.id);
        return {
          success: false,
          error: "첨부 파일 저장에 실패했습니다",
        };
      }
    }

    revalidatePath(`/children/${validated.child_id}`);
    revalidatePath("/dashboard");

    return {
      success: true,
      data: post,
    };
  } catch (error: any) {
    console.error("Create post error:", error);
    return {
      success: false,
      error: error.message || "게시물 작성 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get timeline posts for a child with cursor-based pagination
 */
export async function getTimelinePosts(
  childId: string,
  options: {
    limit?: number;
    cursor?: string; // posted_at ISO string
  } = {}
): Promise<ActionResult<{ posts: TimelinePost[]; nextCursor: string | null }>> {
  try {
    const supabase = await createClerkSupabaseClient();
    const limit = options.limit || 20;

    let query = supabase
      .from("timeline_posts")
      .select("*")
      .eq("child_id", childId)
      .order("posted_at", { ascending: false })
      .limit(limit + 1); // Fetch one extra to determine if there's a next page

    if (options.cursor) {
      query = query.lt("posted_at", options.cursor);
    }

    const { data: posts, error } = await query;

    if (error) {
      console.error("Get timeline posts error:", error);
      return {
        success: false,
        error: "타임라인을 불러오는데 실패했습니다",
      };
    }

    const hasMore = posts.length > limit;
    const postsToReturn = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? postsToReturn[postsToReturn.length - 1].posted_at : null;

    return {
      success: true,
      data: {
        posts: postsToReturn,
        nextCursor,
      },
    };
  } catch (error: any) {
    console.error("Get timeline posts error:", error);
    return {
      success: false,
      error: error.message || "타임라인을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Get a single post by ID with its attachments
 */
export async function getPostById(
  postId: string
): Promise<ActionResult<{ post: TimelinePost; attachments: PostAttachment[] }>> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data: post, error: postError } = await supabase
      .from("timeline_posts")
      .select("*")
      .eq("id", postId)
      .single();

    if (postError) {
      console.error("Get post error:", postError);
      return {
        success: false,
        error: "게시물을 찾을 수 없습니다",
      };
    }

    const { data: attachments, error: attachmentsError } = await supabase
      .from("post_attachments")
      .select("*")
      .eq("post_id", postId)
      .order("display_order", { ascending: true });

    if (attachmentsError) {
      console.error("Get attachments error:", attachmentsError);
      return {
        success: false,
        error: "첨부 파일을 불러오는데 실패했습니다",
      };
    }

    return {
      success: true,
      data: {
        post,
        attachments: attachments || [],
      },
    };
  } catch (error: any) {
    console.error("Get post by ID error:", error);
    return {
      success: false,
      error: error.message || "게시물을 불러오는 중 오류가 발생했습니다",
    };
  }
}

/**
 * Update a timeline post
 */
export async function updatePost(
  postId: string,
  input: UpdatePostInput
): Promise<ActionResult<TimelinePost>> {
  try {
    const validated = updatePostSchema.parse(input);
    const supabase = await createClerkSupabaseClient();

    const { data: post, error } = await supabase
      .from("timeline_posts")
      .update({
        content: validated.content,
        post_type: validated.post_type,
        updated_at: new Date().toISOString(),
      })
      .eq("id", postId)
      .select()
      .single();

    if (error) {
      console.error("Update post error:", error);
      return {
        success: false,
        error: "게시물 수정에 실패했습니다",
      };
    }

    revalidatePath(`/posts/${postId}`);
    revalidatePath(`/children/${post.child_id}`);

    return {
      success: true,
      data: post,
    };
  } catch (error: any) {
    console.error("Update post error:", error);
    return {
      success: false,
      error: error.message || "게시물 수정 중 오류가 발생했습니다",
    };
  }
}

/**
 * Delete a timeline post and its attachments
 */
export async function deletePost(postId: string): Promise<ActionResult> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get post to revalidate child page
    const { data: post } = await supabase
      .from("timeline_posts")
      .select("child_id")
      .eq("id", postId)
      .single();

    // Delete attachments first (cascade might handle this, but being explicit)
    await supabase.from("post_attachments").delete().eq("post_id", postId);

    // Delete the post
    const { error } = await supabase
      .from("timeline_posts")
      .delete()
      .eq("id", postId);

    if (error) {
      console.error("Delete post error:", error);
      return {
        success: false,
        error: "게시물 삭제에 실패했습니다",
      };
    }

    if (post) {
      revalidatePath(`/children/${post.child_id}`);
    }
    revalidatePath("/dashboard");

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("Delete post error:", error);
    return {
      success: false,
      error: error.message || "게시물 삭제 중 오류가 발생했습니다",
    };
  }
}

/**
 * Add attachments to an existing post
 */
export async function addAttachments(
  postId: string,
  attachments: Array<{
    storage_path: string;
    file_name: string;
    file_size: number;
    mime_type: string;
  }>
): Promise<ActionResult> {
  try {
    const supabase = await createClerkSupabaseClient();

    // Get current max display_order
    const { data: existing } = await supabase
      .from("post_attachments")
      .select("display_order")
      .eq("post_id", postId)
      .order("display_order", { ascending: false })
      .limit(1);

    const startOrder = existing && existing.length > 0 ? existing[0].display_order + 1 : 0;

    const attachmentsToInsert = attachments.map((attachment, index) => ({
      post_id: postId,
      storage_path: attachment.storage_path,
      file_name: attachment.file_name,
      file_size: attachment.file_size,
      mime_type: attachment.mime_type,
      display_order: startOrder + index,
    }));

    const { error } = await supabase
      .from("post_attachments")
      .insert(attachmentsToInsert);

    if (error) {
      console.error("Add attachments error:", error);
      return {
        success: false,
        error: "첨부 파일 추가에 실패했습니다",
      };
    }

    revalidatePath(`/posts/${postId}`);

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("Add attachments error:", error);
    return {
      success: false,
      error: error.message || "첨부 파일 추가 중 오류가 발생했습니다",
    };
  }
}

/**
 * Delete a specific attachment
 */
export async function deleteAttachment(attachmentId: string): Promise<ActionResult> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { error } = await supabase
      .from("post_attachments")
      .delete()
      .eq("id", attachmentId);

    if (error) {
      console.error("Delete attachment error:", error);
      return {
        success: false,
        error: "첨부 파일 삭제에 실패했습니다",
      };
    }

    return {
      success: true,
    };
  } catch (error: any) {
    console.error("Delete attachment error:", error);
    return {
      success: false,
      error: error.message || "첨부 파일 삭제 중 오류가 발생했습니다",
    };
  }
}
