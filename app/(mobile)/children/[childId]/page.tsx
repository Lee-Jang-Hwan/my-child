import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Edit, Calendar, Activity } from "lucide-react";
import Link from "next/link";
import { getChildById } from "@/actions/children";
import { AgeDisplay } from "@/components/children/age-display";
import { TimelineList } from "@/components/timeline/timeline-list";
import { FabButton } from "@/components/mobile/fab-button";

// Disable caching for this page
export const dynamic = 'force-dynamic';

interface ChildDetailPageProps {
  params: Promise<{ childId: string }>;
}

export default async function ChildDetailPage({ params }: ChildDetailPageProps) {
  const { userId } = await auth();
  const { childId } = await params;

  if (!userId) {
    redirect("/");
  }

  const result = await getChildById(childId);

  if (!result.success || !result.child) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="아이 정보" showBack />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>
            {result.error || "아이 정보를 찾을 수 없습니다"}
          </p>
        </div>
      </div>
    );
  }

  const child = result.child;
  const fallback = child.name.charAt(0).toUpperCase();

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader
        title={child.name}
        showBack
        rightAction={
          <Link href={`/children/${childId}/edit`} style={{ textDecoration: 'none' }}>
            <button style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}>
              <Edit style={{ width: '20px', height: '20px', color: '#374151' }} />
            </button>
          </Link>
        }
      />

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Profile Section */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '24px 0' }}>
          <div style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            background: child.profile_image_path ? `url(${child.profile_image_path}) center/cover` : '#dbeafe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            fontWeight: 600,
            color: '#2563eb',
          }}>
            {!child.profile_image_path && fallback}
          </div>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: 0 }}>{child.name}</h2>
            <p style={{ color: '#6b7280', marginTop: '4px' }}>
              <AgeDisplay birthDate={child.birth_date} />
            </p>
            {child.gender && (
              <div style={{ marginTop: '8px' }}>
                {child.gender === 'male' && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '14px',
                    fontWeight: 500,
                    background: '#dbeafe',
                    color: '#1e40af',
                  }}>
                    남아
                  </span>
                )}
                {child.gender === 'female' && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '14px',
                    fontWeight: 500,
                    background: '#fce7f3',
                    color: '#9d174d',
                  }}>
                    여아
                  </span>
                )}
                {child.gender === 'other' && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '14px',
                    fontWeight: 500,
                    background: '#f3f4f6',
                    color: '#374151',
                  }}>
                    기타
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Info Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', marginBottom: '4px' }}>
              <Calendar style={{ width: '16px', height: '16px' }} />
              <span style={{ fontSize: '14px', fontWeight: 500 }}>생년월일</span>
            </div>
            <p style={{ color: '#111827', fontWeight: 600, margin: 0 }}>
              {new Date(child.birth_date).toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>

          {child.notes && (
            <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#6b7280', marginBottom: '8px' }}>메모</div>
              <p style={{ color: '#111827', margin: 0 }}>{child.notes}</p>
            </div>
          )}

          {/* Health Records Quick Access */}
          <Link href={`/children/${childId}/health`} style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'linear-gradient(to right, #eff6ff, #dcfce7)',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '8px', background: '#dbeafe', borderRadius: '50%' }}>
                  <Activity style={{ width: '20px', height: '20px', color: '#2563eb' }} />
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: '#111827', margin: 0 }}>건강 기록</p>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>성장 기록, 예방접종, 병원 방문</p>
                </div>
              </div>
              <span style={{ color: '#2563eb', fontSize: '14px', fontWeight: 500 }}>보기 →</span>
            </div>
          </Link>
        </div>

        {/* Timeline Section */}
        <div style={{ paddingTop: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', marginBottom: '16px' }}>
            타임라인
          </h3>
          <TimelineList childId={childId} showActions={true} />
        </div>
      </div>

      {/* FAB Button */}
      <FabButton href={`/posts/new?childId=${childId}`} label="게시물 추가" />
    </div>
  );
}
