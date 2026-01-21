"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useCurrentFamily } from "@/hooks/use-current-family";
import { getFamilyMembers, getInvitations, cancelInvitation } from "@/actions/families";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { FamilyMemberList } from "@/components/family/family-member-list";
import { InviteMemberForm } from "@/components/family/invite-member-form";
import { Loader2, Users, Mail, X } from "lucide-react";
import type { FamilyMember, FamilyInvitation } from "@/types/family";

export default function FamilyPage() {
  const router = useRouter();
  const { user } = useUser();
  const { family, loading: familyLoading } = useCurrentFamily();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [invitations, setInvitations] = useState<FamilyInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const isOwner = user?.id === family?.owner_clerk_id;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!family) return;

    const loadData = async () => {
      setLoading(true);

      const [membersResult, invitationsResult] = await Promise.all([
        getFamilyMembers(family.id),
        getInvitations(family.id),
      ]);

      if (membersResult.success) {
        setMembers(membersResult.members || []);
      }

      if (invitationsResult.success) {
        setInvitations(invitationsResult.invitations || []);
      }

      setLoading(false);
    };

    loadData();
  }, [family]);

  const handleCancelInvitation = async (invitationId: string) => {
    if (!confirm("초대를 취소하시겠습니까?")) return;

    setCancelingId(invitationId);

    try {
      const result = await cancelInvitation(invitationId);

      if (!result.success) {
        alert(result.error || "초대 취소에 실패했습니다");
        return;
      }

      setInvitations((prev) => prev.filter((inv) => inv.id !== invitationId));
    } catch (error) {
      console.error("Cancel invitation error:", error);
      alert("초대 취소 중 오류가 발생했습니다");
    } finally {
      setCancelingId(null);
    }
  };

  const refreshData = async () => {
    if (!family) return;

    const [membersResult, invitationsResult] = await Promise.all([
      getFamilyMembers(family.id),
      getInvitations(family.id),
    ]);

    if (membersResult.success) {
      setMembers(membersResult.members || []);
    }

    if (invitationsResult.success) {
      setInvitations(invitationsResult.invitations || []);
    }

    setShowInviteForm(false);
  };

  if (!mounted) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="가족 관리" />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 0' }}>
          <Loader2 style={{ width: '32px', height: '32px', color: '#9ca3af', animation: 'spin 1s linear infinite' }} />
        </div>
      </div>
    );
  }

  if (!user) {
    router.push("/");
    return null;
  }

  if (familyLoading || loading) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="가족 관리" />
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

  if (!family) {
    return (
      <div style={{ color: '#000' }}>
        <MobileHeader title="가족 관리" />
        <div style={{ padding: '16px' }}>
          <p style={{ textAlign: 'center', color: '#dc2626' }}>가족 정보를 찾을 수 없습니다</p>
        </div>
      </div>
    );
  }

  const pendingInvitations = invitations.filter((inv) => inv.status === "pending");

  return (
    <div style={{ color: '#000' }}>
      <MobileHeader title="가족 관리" />

      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Family Info */}
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: 0 }}>가족 정보</h3>
          </div>
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>가족 이름</span>
                <span style={{ fontWeight: 500 }}>{family.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>멤버 수</span>
                <span style={{ fontWeight: 500 }}>{members.length}명</span>
              </div>
            </div>
          </div>
        </div>

        {/* Members Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <Users style={{ width: '20px', height: '20px' }} />
              가족 멤버
            </h2>
          </div>

          <FamilyMemberList
            members={members}
            ownerClerkId={family.owner_clerk_id}
            onMemberRemoved={refreshData}
          />
        </div>

        {/* Invitations Section */}
        {isOwner && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Mail style={{ width: '20px', height: '20px' }} />
                초대 관리
              </h2>
              {!showInviteForm && (
                <button
                  onClick={() => setShowInviteForm(true)}
                  style={{
                    padding: '6px 12px',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  초대 생성
                </button>
              )}
            </div>

            {showInviteForm && (
              <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>새 초대</h4>
                  <button
                    type="button"
                    onClick={() => setShowInviteForm(false)}
                    style={{
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    <X style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
                <div style={{ padding: '16px' }}>
                  <InviteMemberForm familyId={family.id} onSuccess={refreshData} />
                </div>
              </div>
            )}

            {pendingInvitations.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {pendingInvitations.map((invitation) => (
                  <div key={invitation.id} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                    <div style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <p style={{ fontWeight: 500, color: '#111827', margin: 0 }}>{invitation.email}</p>
                          <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0 0' }}>
                            생성일: {new Date(invitation.created_at).toLocaleDateString("ko-KR")}
                          </p>
                          <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                            만료일: {new Date(invitation.expires_at).toLocaleDateString("ko-KR")}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ padding: '4px 8px', fontSize: '12px', background: '#f3f4f6', borderRadius: '4px' }}>대기 중</span>
                          <button
                            type="button"
                            onClick={() => handleCancelInvitation(invitation.id)}
                            disabled={cancelingId === invitation.id}
                            style={{
                              width: '28px',
                              height: '28px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: 'transparent',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              color: '#dc2626',
                            }}
                          >
                            {cancelingId === invitation.id ? (
                              <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
                            ) : (
                              <X style={{ width: '16px', height: '16px' }} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !showInviteForm && (
                <div style={{ textAlign: 'center', padding: '24px', background: '#f9fafb', borderRadius: '8px' }}>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>대기 중인 초대가 없습니다</p>
                </div>
              )
            )}
          </div>
        )}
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
