"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { createPost } from "@/actions/timeline";
import { createHealthRecord } from "@/actions/health-records";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Building2, User, Stethoscope } from "lucide-react";
import type { HospitalVisitData } from "@/types/health";

interface HospitalVisitFormProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function HospitalVisitForm({ childId, onSuccess, onCancel }: HospitalVisitFormProps) {
  const router = useRouter();
  const { user } = useUser();

  const [hospital, setHospital] = useState("");
  const [doctor, setDoctor] = useState("");
  const [department, setDepartment] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [notes, setNotes] = useState("");
  const [nextVisitDate, setNextVisitDate] = useState("");
  const [recordedAt, setRecordedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError("로그인이 필요합니다");
      return;
    }

    if (!hospital.trim()) {
      setError("병원 이름을 입력해주세요");
      return;
    }

    if (!diagnosis.trim()) {
      setError("진단명/증상을 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create timeline post first
      const postResult = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: `${hospital} 방문 - ${diagnosis}`,
        post_type: "hospital",
        posted_at: new Date(recordedAt).toISOString(),
      });

      if (!postResult.success || !postResult.data) {
        setError(postResult.error || "게시물 작성에 실패했습니다");
        setLoading(false);
        return;
      }

      // Create health record
      const hospitalVisitData: HospitalVisitData = {
        hospital: hospital.trim(),
        doctor: doctor.trim() || undefined,
        department: department.trim() || undefined,
        diagnosis: diagnosis.trim(),
        treatment: treatment.trim() || undefined,
        notes: notes.trim() || undefined,
        next_visit_date: nextVisitDate || undefined,
      };

      const healthResult = await createHealthRecord({
        post_id: postResult.data.id,
        record_type: "hospital_visit",
        data: hospitalVisitData,
        recorded_at: new Date(recordedAt).toISOString(),
      });

      if (!healthResult.success) {
        setError(healthResult.error || "건강 기록 저장에 실패했습니다");
        setLoading(false);
        return;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/children/${childId}/health`);
      }
    } catch (err: any) {
      console.error("Hospital visit form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Visit Date */}
      <div className="space-y-2">
        <Label htmlFor="recorded-at">
          방문일 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="recorded-at"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Hospital */}
      <div className="space-y-2">
        <Label htmlFor="hospital" className="flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          병원 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="hospital"
          value={hospital}
          onChange={(e) => setHospital(e.target.value)}
          placeholder="병원 이름"
          required
        />
      </div>

      {/* Department */}
      <div className="space-y-2">
        <Label htmlFor="department" className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4" />
          진료과
        </Label>
        <Input
          id="department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          placeholder="예: 소아과, 이비인후과"
        />
      </div>

      {/* Doctor */}
      <div className="space-y-2">
        <Label htmlFor="doctor" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          담당 의사
        </Label>
        <Input
          id="doctor"
          value={doctor}
          onChange={(e) => setDoctor(e.target.value)}
          placeholder="담당 의사 이름"
        />
      </div>

      {/* Diagnosis */}
      <div className="space-y-2">
        <Label htmlFor="diagnosis">
          진단명/증상 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="diagnosis"
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
          placeholder="예: 감기, 중이염"
          required
        />
      </div>

      {/* Treatment */}
      <div className="space-y-2">
        <Label htmlFor="treatment">처방/치료 내용</Label>
        <Textarea
          id="treatment"
          value={treatment}
          onChange={(e) => setTreatment(e.target.value)}
          placeholder="처방받은 약이나 치료 내용"
          rows={3}
        />
      </div>

      {/* Next Visit Date */}
      <div className="space-y-2">
        <Label htmlFor="next-visit-date">다음 방문 예정일</Label>
        <Input
          id="next-visit-date"
          type="date"
          value={nextVisitDate}
          onChange={(e) => setNextVisitDate(e.target.value)}
        />
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">추가 메모</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="추가 메모를 입력하세요"
          rows={3}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Submit Buttons */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel || (() => router.back())}
          disabled={loading}
        >
          취소
        </Button>
        <Button type="submit" className="flex-1" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              저장 중...
            </>
          ) : (
            "저장"
          )}
        </Button>
      </div>
    </form>
  );
}
