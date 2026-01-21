import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { ChildForm } from "@/components/children/child-form";

// Disable caching for this page
export const dynamic = 'force-dynamic';

export default async function NewChildPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="아이 추가" showBack />
      <div style={{ padding: '16px' }}>
        <ChildForm mode="create" />
      </div>
    </div>
  );
}
