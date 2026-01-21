"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { acceptInvitation } from "@/actions/families";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { Loader2, CheckCircle, XCircle, Users } from "lucide-react";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default function InvitePage({ params }: InvitePageProps) {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [token, setToken] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    params.then((p) => setToken(p.token));
  }, [params]);

  const handleAccept = async () => {
    if (!user) {
      router.push(`/sign-in?redirect_url=/invite/${token}`);
      return;
    }

    setLoading(true);

    try {
      const response = await acceptInvitation(token, user.id);

      if (response.success) {
        setResult({
          success: true,
          message: "가족에 성공적으로 참여했습니다!",
        });

        // Redirect to family page after 2 seconds
        setTimeout(() => {
          router.push("/family");
        }, 2000);
      } else {
        setResult({
          success: false,
          message: response.error || "초대 수락에 실패했습니다",
        });
      }
    } catch (error) {
      console.error("Accept invitation error:", error);
      setResult({
        success: false,
        message: "초대 수락 중 오류가 발생했습니다",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || !isLoaded) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="초대 수락" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
          <Loader2 style={{ width: '32px', height: '32px', color: '#9ca3af', animation: 'spin 1s linear infinite' }} />
        </div>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="가족 초대" />

      <div style={{ padding: '16px' }}>
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '16px', background: '#eff6ff', borderRadius: '50%' }}>
              <Users style={{ width: '32px', height: '32px', color: '#2563eb' }} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, textAlign: 'center', margin: 0 }}>
              가족 초대를 받으셨습니다
            </h3>
          </div>

          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!result ? (
              <>
                <p style={{ textAlign: 'center', color: '#6b7280', margin: 0 }}>
                  {user
                    ? "아래 버튼을 눌러 가족에 참여하세요"
                    : "로그인 후 초대를 수락할 수 있습니다"}
                </p>

                <button
                  onClick={handleAccept}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '16px',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 style={{ width: '20px', height: '20px', animation: 'spin 1s linear infinite' }} />
                      처리 중...
                    </>
                  ) : user ? (
                    "초대 수락"
                  ) : (
                    "로그인하기"
                  )}
                </button>
              </>
            ) : result.success ? (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <CheckCircle style={{ width: '64px', height: '64px', color: '#16a34a', margin: '0 auto' }} />
                <p style={{ fontSize: '18px', fontWeight: 500, color: '#16a34a', margin: 0 }}>
                  {result.message}
                </p>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                  가족 페이지로 이동합니다...
                </p>
              </div>
            ) : (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <XCircle style={{ width: '64px', height: '64px', color: '#dc2626', margin: '0 auto' }} />
                <p style={{ fontSize: '18px', fontWeight: 500, color: '#dc2626', margin: 0 }}>
                  {result.message}
                </p>
                <button
                  onClick={() => router.push("/")}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'white',
                    color: '#000',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  홈으로 돌아가기
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
