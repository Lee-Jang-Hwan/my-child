"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { removeMember } from "@/actions/families";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoleBadge } from "./role-badge";
import { Trash2, Loader2 } from "lucide-react";
import type { FamilyMember } from "@/types/family";

interface FamilyMemberListProps {
  members: FamilyMember[];
  ownerClerkId: string;
  onMemberRemoved?: () => void;
}

export function FamilyMemberList({
  members,
  ownerClerkId,
  onMemberRemoved,
}: FamilyMemberListProps) {
  const { user } = useUser();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const isOwner = user?.id === ownerClerkId;

  const handleRemove = async (member: FamilyMember) => {
    if (!confirm(`${member.clerk_id} 님을 가족에서 제거하시겠습니까?`)) {
      return;
    }

    setRemovingId(member.id);

    try {
      const result = await removeMember(member.family_id, member.clerk_id);

      if (!result.success) {
        alert(result.error || "멤버 제거에 실패했습니다");
        setRemovingId(null);
        return;
      }

      if (onMemberRemoved) {
        onMemberRemoved();
      }
    } catch (error) {
      console.error("Remove member error:", error);
      alert("멤버 제거 중 오류가 발생했습니다");
    } finally {
      setRemovingId(null);
    }
  };

  if (members.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg">
        <p className="text-gray-500">가족 멤버가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {members.map((member) => {
        const isCurrentUser = user?.id === member.clerk_id;
        const canRemove = isOwner && member.role !== "owner" && !isCurrentUser;

        return (
          <Card key={member.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gray-100 text-gray-600">
                      {member.clerk_id.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">
                        {member.clerk_id}
                        {isCurrentUser && (
                          <span className="text-sm text-gray-500 ml-1">(나)</span>
                        )}
                      </p>
                      <RoleBadge role={member.role} />
                    </div>
                    <p className="text-xs text-gray-500">
                      가입일: {new Date(member.joined_at).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                </div>

                {canRemove && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(member)}
                    disabled={removingId === member.id}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {removingId === member.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
