import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { getPostById } from "@/actions/timeline";
import { TimelinePostCard } from "@/components/timeline/timeline-post";
import Image from "next/image";

// Disable caching for this page
export const dynamic = 'force-dynamic';

interface PostDetailPageProps {
  params: Promise<{ postId: string }>;
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { userId } = await auth();
  const { postId } = await params;

  if (!userId) {
    redirect("/");
  }

  const result = await getPostById(postId);

  if (!result.success || !result.data) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="게시물" showBack />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>
            {result.error || "게시물을 찾을 수 없습니다"}
          </p>
        </div>
      </div>
    );
  }

  const { post, attachments } = result.data;

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="게시물" showBack />
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Full-size images */}
        {attachments.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '1/1',
                  background: '#f3f4f6',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                <Image
                  src={attachment.storage_path}
                  alt={attachment.file_name}
                  fill
                  style={{ objectFit: 'contain' }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Post details */}
        <TimelinePostCard post={post} attachments={[]} showActions={false} />
      </div>
    </div>
  );
}
