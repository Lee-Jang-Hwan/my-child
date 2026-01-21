"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { createPost } from "@/actions/timeline";
import { createHealthRecord } from "@/actions/health-records";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Building2, User, Stethoscope, Calendar } from "lucide-react";
import type { HospitalVisitData } from "@/types/health";

interface HospitalFormFieldsProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function HospitalFormFields({ childId, onSuccess, onCancel }: HospitalFormFieldsProps) {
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
      }
    } catch (err: any) {
      console.error("Hospital visit form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Visit Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="hospital-date" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar style={{ width: '16px', height: '16px' }} />
          방문일 <span style={{ color: '#ef4444' }}>*</span>
        </Label>
        <Input
          id="hospital-date"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Hospital */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="hospital" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building2 style={{ width: '16px', height: '16px' }} />
          병원 <span style={{ color: '#ef4444' }}>*</span>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="department" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Stethoscope style={{ width: '16px', height: '16px' }} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="doctor" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User style={{ width: '16px', height: '16px' }} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="diagnosis">
          진단명/증상 <span style={{ color: '#ef4444' }}>*</span>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="next-visit-date">다음 방문 예정일</Label>
        <Input
          id="next-visit-date"
          type="date"
          value={nextVisitDate}
          onChange={(e) => setNextVisitDate(e.target.value)}
        />
      </div>

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="hospital-notes">추가 메모</Label>
        <Textarea
          id="hospital-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="추가 메모를 입력하세요"
          rows={3}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px' }}>
          <p style={{ fontSize: '14px', color: '#dc2626', margin: 0 }}>{error}</p>
        </div>
      )}

      {/* Submit Buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <Button
          type="button"
          variant="outline"
          style={{ flex: 1 }}
          onClick={onCancel}
          disabled={loading}
        >
          취소
        </Button>
        <Button type="submit" style={{ flex: 1 }} disabled={loading}>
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
