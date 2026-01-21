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
import { Loader2, Ruler, Scale, CircleDot } from "lucide-react";
import type { MeasurementData } from "@/types/health";

interface MeasurementFormProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function MeasurementForm({ childId, onSuccess, onCancel }: MeasurementFormProps) {
  const router = useRouter();
  const { user } = useUser();

  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [headCircumferenceCm, setHeadCircumferenceCm] = useState("");
  const [notes, setNotes] = useState("");
  const [recordedAt, setRecordedAt] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateBMI = (weight: number, height: number): number => {
    const heightInMeters = height / 100;
    return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError("로그인이 필요합니다");
      return;
    }

    const weight = weightKg ? parseFloat(weightKg) : undefined;
    const height = heightCm ? parseFloat(heightCm) : undefined;
    const headCircumference = headCircumferenceCm
      ? parseFloat(headCircumferenceCm)
      : undefined;

    if (!weight && !height && !headCircumference) {
      setError("최소 하나의 측정값을 입력해주세요");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create timeline post first
      const postResult = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: notes || undefined,
        post_type: "measurement",
        posted_at: new Date(recordedAt).toISOString(),
      });

      if (!postResult.success || !postResult.data) {
        setError(postResult.error || "게시물 작성에 실패했습니다");
        setLoading(false);
        return;
      }

      // Calculate BMI if both weight and height are provided
      let bmi: number | undefined;
      if (weight && height) {
        bmi = calculateBMI(weight, height);
      }

      // Create health record
      const measurementData: MeasurementData = {
        weight_kg: weight,
        height_cm: height,
        head_circumference_cm: headCircumference,
        bmi,
        notes: notes || undefined,
      };

      const healthResult = await createHealthRecord({
        post_id: postResult.data.id,
        record_type: "measurement",
        data: measurementData,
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
      console.error("Measurement form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Recorded Date */}
      <div className="space-y-2">
        <Label htmlFor="recorded-at">
          측정일 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="recorded-at"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Weight */}
      <div className="space-y-2">
        <Label htmlFor="weight" className="flex items-center gap-2">
          <Scale className="h-4 w-4" />
          체중 (kg)
        </Label>
        <Input
          id="weight"
          type="number"
          step="0.1"
          min="0"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          placeholder="예: 12.5"
        />
      </div>

      {/* Height */}
      <div className="space-y-2">
        <Label htmlFor="height" className="flex items-center gap-2">
          <Ruler className="h-4 w-4" />
          키 (cm)
        </Label>
        <Input
          id="height"
          type="number"
          step="0.1"
          min="0"
          value={heightCm}
          onChange={(e) => setHeightCm(e.target.value)}
          placeholder="예: 85.5"
        />
      </div>

      {/* Head Circumference */}
      <div className="space-y-2">
        <Label htmlFor="head-circumference" className="flex items-center gap-2">
          <CircleDot className="h-4 w-4" />
          머리둘레 (cm)
        </Label>
        <Input
          id="head-circumference"
          type="number"
          step="0.1"
          min="0"
          value={headCircumferenceCm}
          onChange={(e) => setHeadCircumferenceCm(e.target.value)}
          placeholder="예: 48.0"
        />
      </div>

      {/* BMI Display */}
      {weightKg && heightCm && (
        <div className="p-3 bg-blue-50 rounded-md">
          <p className="text-sm text-blue-700">
            BMI: {calculateBMI(parseFloat(weightKg), parseFloat(heightCm))}
          </p>
        </div>
      )}

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">메모</Label>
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
