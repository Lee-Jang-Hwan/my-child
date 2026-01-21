import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { ChildForm } from "@/components/children/child-form";
import { getChildById } from "@/actions/children";

// Disable caching for this page
export const dynamic = 'force-dynamic';

interface EditChildPageProps {
  params: Promise<{ childId: string }>;
}

export default async function EditChildPage({ params }: EditChildPageProps) {
  const { userId } = await auth();
  const { childId } = await params;

  if (!userId) {
    redirect("/");
  }

  const result = await getChildById(childId);

  if (!result.success || !result.child) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="아이 수정" showBack />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>
            {result.error || "아이 정보를 찾을 수 없습니다"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="아이 수정" showBack />
      <div style={{ padding: '16px' }}>
        <ChildForm mode="edit" child={result.child} />
      </div>
    </div>
  );
}
