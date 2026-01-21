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
import { Loader2, Syringe, Building2, Hash } from "lucide-react";
import type { VaccinationData } from "@/types/health";

interface VaccinationFormProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

// Common vaccinations in Korea
const COMMON_VACCINES = [
  "BCG (결핵)",
  "B형간염",
  "DTaP (디프테리아/파상풍/백일해)",
  "Td/Tdap",
  "폴리오 (IPV)",
  "Hib (뇌수막염)",
  "폐렴구균 (PCV)",
  "MMR (홍역/유행성이하선염/풍진)",
  "수두",
  "A형간염",
  "일본뇌염 (사백신)",
  "일본뇌염 (생백신)",
  "HPV (인유두종바이러스)",
  "인플루엔자 (독감)",
  "로타바이러스",
  "기타",
];

export function VaccinationForm({ childId, onSuccess, onCancel }: VaccinationFormProps) {
  const router = useRouter();
  const { user } = useUser();

  const [vaccineName, setVaccineName] = useState("");
  const [customVaccineName, setCustomVaccineName] = useState("");
  const [doseNumber, setDoseNumber] = useState("1");
  const [batchNumber, setBatchNumber] = useState("");
  const [administeredBy, setAdministeredBy] = useState("");
  const [location, setLocation] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [reactions, setReactions] = useState("");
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

    const finalVaccineName = vaccineName === "기타" ? customVaccineName : vaccineName;

    if (!finalVaccineName.trim()) {
      setError("백신 이름을 선택하거나 입력해주세요");
      return;
    }

    const dose = parseInt(doseNumber, 10);
    if (isNaN(dose) || dose < 1) {
      setError("올바른 차수를 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create timeline post first
      const postResult = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: `${finalVaccineName} ${dose}차 접종`,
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
        vaccine_name: finalVaccineName.trim(),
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
      } else {
        router.push(`/children/${childId}/health`);
      }
    } catch (err: any) {
      console.error("Vaccination form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Vaccination Date */}
      <div className="space-y-2">
        <Label htmlFor="recorded-at">
          접종일 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="recorded-at"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Vaccine Name */}
      <div className="space-y-2">
        <Label htmlFor="vaccine-name" className="flex items-center gap-2">
          <Syringe className="h-4 w-4" />
          백신 이름 <span className="text-red-500">*</span>
        </Label>
        <select
          id="vaccine-name"
          value={vaccineName}
          onChange={(e) => setVaccineName(e.target.value)}
          className="w-full h-10 px-3 py-2 border rounded-md bg-background text-sm"
          required
        >
          <option value="">백신을 선택하세요</option>
          {COMMON_VACCINES.map((vaccine) => (
            <option key={vaccine} value={vaccine}>
              {vaccine}
            </option>
          ))}
        </select>
      </div>

      {/* Custom Vaccine Name (if "기타" selected) */}
      {vaccineName === "기타" && (
        <div className="space-y-2">
          <Label htmlFor="custom-vaccine-name">
            백신 이름 직접 입력 <span className="text-red-500">*</span>
          </Label>
          <Input
            id="custom-vaccine-name"
            value={customVaccineName}
            onChange={(e) => setCustomVaccineName(e.target.value)}
            placeholder="백신 이름을 입력하세요"
            required={vaccineName === "기타"}
          />
        </div>
      )}

      {/* Dose Number */}
      <div className="space-y-2">
        <Label htmlFor="dose-number" className="flex items-center gap-2">
          <Hash className="h-4 w-4" />
          접종 차수 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="dose-number"
          type="number"
          min="1"
          value={doseNumber}
          onChange={(e) => setDoseNumber(e.target.value)}
          placeholder="예: 1"
          required
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location" className="flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          접종 기관
        </Label>
        <Input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="병원/의원 이름"
        />
      </div>

      {/* Administered By */}
      <div className="space-y-2">
        <Label htmlFor="administered-by">접종 의료진</Label>
        <Input
          id="administered-by"
          value={administeredBy}
          onChange={(e) => setAdministeredBy(e.target.value)}
          placeholder="의사/간호사 이름"
        />
      </div>

      {/* Batch Number */}
      <div className="space-y-2">
        <Label htmlFor="batch-number">백신 제조번호 (Lot)</Label>
        <Input
          id="batch-number"
          value={batchNumber}
          onChange={(e) => setBatchNumber(e.target.value)}
          placeholder="제조번호"
        />
      </div>

      {/* Next Due Date */}
      <div className="space-y-2">
        <Label htmlFor="next-due-date">다음 접종 예정일</Label>
        <Input
          id="next-due-date"
          type="date"
          value={nextDueDate}
          onChange={(e) => setNextDueDate(e.target.value)}
        />
      </div>

      {/* Reactions */}
      <div className="space-y-2">
        <Label htmlFor="reactions">접종 후 반응/이상반응</Label>
        <Textarea
          id="reactions"
          value={reactions}
          onChange={(e) => setReactions(e.target.value)}
          placeholder="접종 후 나타난 반응이 있다면 기록해주세요"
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
