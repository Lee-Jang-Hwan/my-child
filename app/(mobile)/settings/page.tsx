import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { UserButton } from "@clerk/nextjs";
import { Users, Info, Shield } from "lucide-react";
import Link from "next/link";

// Disable caching for this page
export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const settingsItems = [
    {
      title: "가족 관리",
      description: "가족 멤버 초대 및 관리",
      icon: Users,
      href: "/family",
      color: "#2563eb",
      bgColor: "#eff6ff",
    },
    {
      title: "개인정보 보호",
      description: "개인정보 및 권한 설정",
      icon: Shield,
      href: "#",
      color: "#16a34a",
      bgColor: "#dcfce7",
    },
    {
      title: "앱 정보",
      description: "버전 및 이용약관",
      icon: Info,
      href: "#",
      color: "#9333ea",
      bgColor: "#f3e8ff",
    },
  ];

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="설정" />

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* User Profile Card */}
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: 0 }}>프로필</h3>
          </div>
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-12 w-12",
                    },
                  }}
                />
                <div>
                  <p style={{ fontWeight: 500, color: '#111827', margin: 0 }}>계정 관리</p>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>프로필 및 보안 설정</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {settingsItems.map((item) => {
            const Icon = item.icon;
            const content = (
              <div style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      padding: '12px',
                      borderRadius: '8px',
                      backgroundColor: item.bgColor
                    }}>
                      <Icon style={{ width: '20px', height: '20px', color: item.color }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontWeight: 500, color: '#111827', margin: 0 }}>{item.title}</h4>
                      <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>{item.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            );

            if (item.href === "#") {
              return <div key={item.title}>{content}</div>;
            }

            return (
              <Link key={item.title} href={item.href} style={{ textDecoration: 'none' }}>
                {content}
              </Link>
            );
          })}
        </div>

        {/* App Info */}
        <div style={{ textAlign: 'center', padding: '16px', fontSize: '14px', color: '#6b7280' }}>
          <p style={{ margin: 0 }}>My Child Health Tracker</p>
          <p style={{ fontSize: '12px', marginTop: '4px' }}>Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
