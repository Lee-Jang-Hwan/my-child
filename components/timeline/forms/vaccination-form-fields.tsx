"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { createPost } from "@/actions/timeline";
import { createHealthRecord } from "@/actions/health-records";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Syringe, Building2, User, Calendar, Hash, AlertTriangle } from "lucide-react";
import type { VaccinationData } from "@/types/health";

// Common vaccines in Korea for children
const COMMON_VACCINES = [
  { value: "BCG", label: "BCG (결핵)" },
  { value: "HepB", label: "B형간염" },
  { value: "DTaP", label: "DTaP (디프테리아/파상풍/백일해)" },
  { value: "IPV", label: "IPV (폴리오)" },
  { value: "Hib", label: "Hib (뇌수막염)" },
  { value: "PCV", label: "PCV (폐렴구균)" },
  { value: "MMR", label: "MMR (홍역/유행성이하선염/풍진)" },
  { value: "VAR", label: "VAR (수두)" },
  { value: "HepA", label: "A형간염" },
  { value: "JE", label: "일본뇌염" },
  { value: "Flu", label: "인플루엔자" },
  { value: "Rotavirus", label: "로타바이러스" },
  { value: "other", label: "기타 (직접 입력)" },
];

interface VaccinationFormFieldsProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function VaccinationFormFields({ childId, onSuccess, onCancel }: VaccinationFormFieldsProps) {
  const { user } = useUser();

  const [selectedVaccine, setSelectedVaccine] = useState("");
  const [customVaccineName, setCustomVaccineName] = useState("");
  const [doseNumber, setDoseNumber] = useState("1");
  const [location, setLocation] = useState("");
  const [administeredBy, setAdministeredBy] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [reactions, setReactions] = useState("");
  const [recordedAt, setRecordedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getVaccineName = () => {
    if (selectedVaccine === "other") {
      return customVaccineName.trim();
    }
    const vaccine = COMMON_VACCINES.find((v) => v.value === selectedVaccine);
    return vaccine?.label || selectedVaccine;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError("로그인이 필요합니다");
      return;
    }

    if (!selectedVaccine) {
      setError("백신을 선택해주세요");
      return;
    }

    if (selectedVaccine === "other" && !customVaccineName.trim()) {
      setError("백신 이름을 입력해주세요");
      return;
    }

    const dose = parseInt(doseNumber, 10);
    if (isNaN(dose) || dose < 1) {
      setError("접종 차수를 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const vaccineName = getVaccineName();

      // Create timeline post first
      const postResult = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: `${vaccineName} ${dose}차 접종${location ? ` - ${location}` : ""}`,
        post_type: "vaccination",
        posted_at: new Date(recordedAt).toISOString(),
      });

      if (!postResult.success || !postResult.data) {
        setError(postResult.error || "게시물 작성에 실패했습니다");
        setLoading(false);
        return;
      }

      // Create health record
      const vaccinationData: VaccinationData = {
        vaccine_name: vaccineName,
        dose_number: dose,
        batch_number: batchNumber.trim() || undefined,
        administered_by: administeredBy.trim() || undefined,
        location: location.trim() || undefined,
        next_due_date: nextDueDate || undefined,
        reactions: reactions.trim() || undefined,
      };

      const healthResult = await createHealthRecord({
        post_id: postResult.data.id,
        record_type: "vaccination",
        data: vaccinationData,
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
      console.error("Vaccination form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Vaccination Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="vaccination-date" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar style={{ width: '16px', height: '16px' }} />
          접종일 <span style={{ color: '#ef4444' }}>*</span>
        </Label>
        <Input
          id="vaccination-date"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Vaccine Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="vaccine" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Syringe style={{ width: '16px', height: '16px' }} />
          백신 종류 <span style={{ color: '#ef4444' }}>*</span>
        </Label>
        <select
          id="vaccine"
          value={selectedVaccine}
          onChange={(e) => setSelectedVaccine(e.target.value)}
          required
          style={{
            width: '100%',
            height: '40px',
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            fontSize: '14px',
            backgroundColor: 'white',
          }}
        >
          <option value="">백신을 선택하세요</option>
          {COMMON_VACCINES.map((vaccine) => (
            <option key={vaccine.value} value={vaccine.value}>
              {vaccine.label}
            </option>
          ))}
        </select>
      </div>

      {/* Custom Vaccine Name (when "other" is selected) */}
      {selectedVaccine === "other" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Label htmlFor="custom-vaccine">
            백신 이름 <span style={{ color: '#ef4444' }}>*</span>
          </Label>
          <Input
            id="custom-vaccine"
            value={customVaccineName}
            onChange={(e) => setCustomVaccineName(e.target.value)}
            placeholder="백신 이름을 입력하세요"
            required
          />
        </div>
      )}

      {/* Dose Number */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="dose-number" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Hash style={{ width: '16px', height: '16px' }} />
          접종 차수 <span style={{ color: '#ef4444' }}>*</span>
        </Label>
        <Input
          id="dose-number"
          type="number"
          min="1"
          value={doseNumber}
          onChange={(e) => setDoseNumber(e.target.value)}
          placeholder="예: 1, 2, 3"
          required
        />
      </div>

      {/* Location */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="vaccination-location" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building2 style={{ width: '16px', height: '16px' }} />
          접종 기관
        </Label>
        <Input
          id="vaccination-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="예: OO소아과"
        />
      </div>

      {/* Administered By */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="administered-by" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User style={{ width: '16px', height: '16px' }} />
          접종 의료인
        </Label>
        <Input
          id="administered-by"
          value={administeredBy}
          onChange={(e) => setAdministeredBy(e.target.value)}
          placeholder="접종한 의사/간호사 이름"
        />
      </div>

      {/* Batch Number */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="batch-number">제조번호 (Lot Number)</Label>
        <Input
          id="batch-number"
          value={batchNumber}
          onChange={(e) => setBatchNumber(e.target.value)}
          placeholder="백신 제조번호"
        />
      </div>

      {/* Next Due Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="next-due-date">다음 접종 예정일</Label>
        <Input
          id="next-due-date"
          type="date"
          value={nextDueDate}
          onChange={(e) => setNextDueDate(e.target.value)}
        />
      </div>

      {/* Reactions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="reactions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle style={{ width: '16px', height: '16px' }} />
          이상반응
        </Label>
        <Textarea
          id="reactions"
          value={reactions}
          onChange={(e) => setReactions(e.target.value)}
          placeholder="접종 후 이상반응이 있었다면 기록해주세요"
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
