"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Plus, Loader2 } from "lucide-react";
import Link from "next/link";
import { useChildren } from "@/hooks/use-children";
import { ChildCard } from "@/components/children/child-card";

export default function ChildrenPage() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const { children, loading, error } = useChildren();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push("/");
    }
  }, [isLoaded, user, router]);

  // Show loading while checking auth or not mounted
  if (!mounted || !isLoaded) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="아이들" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
          <Loader2 style={{ width: '32px', height: '32px', color: '#3b82f6', animation: 'spin 1s linear infinite' }} />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader
        title="아이들"
        rightAction={
          <Link href="/children/new" style={{ textDecoration: 'none' }}>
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
              <Plus style={{ width: '20px', height: '20px', color: '#374151' }} />
            </button>
          </Link>
        }
      />

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f3f4f6', animation: 'pulse 2s infinite' }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ width: '96px', height: '20px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} />
                    <div style={{ width: '128px', height: '16px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
          </div>
        ) : children.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <p style={{ color: '#6b7280', marginBottom: '16px' }}>
              아직 등록된 아이가 없습니다
            </p>
            <Link href="/children/new" style={{ textDecoration: 'none' }}>
              <button style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: '#000',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
              }}>
                <Plus style={{ width: '16px', height: '16px' }} />
                아이 추가하기
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {children.map((child) => (
              <ChildCard key={child.id} child={child} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
