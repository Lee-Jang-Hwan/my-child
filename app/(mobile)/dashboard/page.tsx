import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Baby, Plus, Users } from "lucide-react";
import Link from "next/link";

// Disable caching for this page
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="우리 아이 건강 노트" />

      <div style={{ padding: '16px' }}>
        {/* Welcome section */}
        <div style={{ background: 'linear-gradient(to bottom right, #eff6ff, #eef2ff)', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
            환영합니다! 👋
          </h2>
          <p style={{ color: '#4b5563' }}>
            아이의 소중한 순간과 건강을 기록해보세요
          </p>
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', marginBottom: '12px' }}>빠른 시작</h3>

          <Link href="/children/new" style={{ display: 'block', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <div style={{ flexShrink: 0, width: '48px', height: '48px', background: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Baby style={{ width: '24px', height: '24px', color: '#2563eb' }} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontWeight: 600, color: '#111827' }}>아이 추가하기</h4>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>첫 번째 아이 프로필을 만들어보세요</p>
              </div>
            </div>
          </Link>

          <Link href="/posts/new" style={{ display: 'block', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <div style={{ flexShrink: 0, width: '48px', height: '48px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Plus style={{ width: '24px', height: '24px', color: '#16a34a' }} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontWeight: 600, color: '#111827' }}>기록 작성하기</h4>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>사진과 함께 오늘의 순간을 기록하세요</p>
              </div>
            </div>
          </Link>

          <Link href="/family" style={{ display: 'block', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
              <div style={{ flexShrink: 0, width: '48px', height: '48px', background: '#f3e8ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users style={{ width: '24px', height: '24px', color: '#9333ea' }} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontWeight: 600, color: '#111827' }}>가족 초대하기</h4>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>가족과 함께 아이의 성장을 공유하세요</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Info section */}
        <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '16px' }}>
          <h4 style={{ fontWeight: 600, color: '#111827', marginBottom: '8px' }}>💡 시작하기</h4>
          <ul style={{ fontSize: '14px', color: '#4b5563' }}>
            <li style={{ marginBottom: '4px' }}>• 먼저 아이 프로필을 추가하세요</li>
            <li style={{ marginBottom: '4px' }}>• 사진과 코멘트로 일상을 기록하세요</li>
            <li style={{ marginBottom: '4px' }}>• 신체 측정, 병원 방문, 예방접종도 관리할 수 있어요</li>
            <li>• 가족을 초대하여 함께 관리하세요</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
