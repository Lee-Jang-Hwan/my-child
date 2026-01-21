// Timeline and post-related types

export type PostType = 'photo' | 'measurement' | 'hospital' | 'vaccination' | 'memo' | 'milestone';

export interface TimelinePost {
  id: string;
  child_id: string;
  author_clerk_id: string;
  content: string | null;
  post_type: PostType;
  posted_at: string;
  created_at: string;
  updated_at: string;
}

export interface PostAttachment {
  id: string;
  post_id: string;
  storage_path: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  display_order: number;
  created_at: string;
}

export interface TimelinePostWithAttachments extends TimelinePost {
  post_attachments: PostAttachment[];
}

export interface TimelinePostWithDetails extends TimelinePostWithAttachments {
  author_name: string;
  child_name: string;
}

export interface CreatePostInput {
  child_id: string;
  author_clerk_id: string;
  content?: string;
  post_type: PostType;
  posted_at?: string;
  attachments?: Array<{
    storage_path: string;
    file_name: string;
    file_size: number;
    mime_type: string;
  }>;
}

export interface UpdatePostInput {
  content?: string;
  post_type?: PostType;
  posted_at?: string;
}

export interface CreateAttachmentInput {
  post_id: string;
  storage_path: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
  display_order: number;
}

export interface TimelineResponse {
  posts: TimelinePostWithAttachments[];
  nextCursor: string | null;
  hasMore: boolean;
}
