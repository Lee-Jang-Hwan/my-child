"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { createInvitation } from "@/actions/families";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail } from "lucide-react";

interface InviteMemberFormProps {
  familyId: string;
  onSuccess?: () => void;
}

export function InviteMemberForm({ familyId, onSuccess }: InviteMemberFormProps) {
  const { user } = useUser();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError("사용자 정보를 찾을 수 없습니다");
      return;
    }

    if (!email.trim()) {
      setError("이메일을 입력해주세요");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("올바른 이메일 주소를 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await createInvitation({
        family_id: familyId,
        email: email.trim(),
        role: "member",
        invited_by: user.id,
      });

      if (!result.success) {
        setError(result.error || "초대 생성에 실패했습니다");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setEmail("");

      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error("Invite member error:", err);
      setError(err.message || "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">
          이메일 주소 <span className="text-red-500">*</span>
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            className="pl-10"
            disabled={loading}
            required
          />
        </div>
        <p className="text-xs text-gray-500">
          초대 링크가 이 이메일로 전송됩니다 (7일간 유효)
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-600">초대가 생성되었습니다!</p>
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            초대 생성 중...
          </>
        ) : (
          "초대 생성"
        )}
      </Button>
    </form>
  );
}
