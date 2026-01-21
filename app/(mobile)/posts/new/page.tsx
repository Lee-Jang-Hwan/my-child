import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { PostForm } from "@/components/timeline/post-form";

// Disable caching for this page
export const dynamic = 'force-dynamic';

interface NewPostPageProps {
  searchParams: Promise<{ childId?: string; type?: string }>;
}

export default async function NewPostPage({ searchParams }: NewPostPageProps) {
  const { userId } = await auth();
  const params = await searchParams;

  if (!userId) {
    redirect("/");
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="게시물 작성" showBack />
      <div style={{ padding: '16px' }}>
        <PostForm
          defaultChildId={params.childId}
          defaultType={params.type as any}
        />
      </div>
    </div>
  );
}
