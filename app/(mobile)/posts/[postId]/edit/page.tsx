import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { getPostById } from "@/actions/timeline";
import { PostEditForm } from "@/components/timeline/post-edit-form";

// Disable caching for this page
export const dynamic = 'force-dynamic';

interface EditPostPageProps {
  params: Promise<{ postId: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { userId } = await auth();
  const { postId } = await params;

  if (!userId) {
    redirect("/");
  }

  const result = await getPostById(postId);

  if (!result.success || !result.data) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="게시물 수정" showBack />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>
            {result.error || "게시물을 찾을 수 없습니다"}
          </p>
        </div>
      </div>
    );
  }

  const { post, attachments } = result.data;

  // Check if user is the author
  if (post.author_clerk_id !== userId) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="게시물 수정" showBack />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>
            본인이 작성한 게시물만 수정할 수 있습니다
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="게시물 수정" showBack />
      <div style={{ padding: '16px' }}>
        <PostEditForm post={post} attachments={attachments} />
      </div>
    </div>
  );
}
