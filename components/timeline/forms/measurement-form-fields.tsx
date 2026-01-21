"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { createPost } from "@/actions/timeline";
import { createHealthRecord } from "@/actions/health-records";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Ruler, Scale, CircleDot, Calendar } from "lucide-react";
import type { MeasurementData } from "@/types/health";

interface MeasurementFormFieldsProps {
  childId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function MeasurementFormFields({ childId, onSuccess, onCancel }: MeasurementFormFieldsProps) {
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
      // Build content for timeline
      const measurements: string[] = [];
      if (weight) measurements.push(`체중: ${weight}kg`);
      if (height) measurements.push(`키: ${height}cm`);
      if (headCircumference) measurements.push(`머리둘레: ${headCircumference}cm`);

      // Create timeline post first
      const postResult = await createPost({
        child_id: childId,
        author_clerk_id: user.id,
        content: measurements.join(", ") + (notes ? `\n${notes}` : ""),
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
      }
    } catch (err: any) {
      console.error("Measurement form error:", err);
      setError(err.message || "오류가 발생했습니다");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Recorded Date */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="measurement-date" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar style={{ width: '16px', height: '16px' }} />
          측정일 <span style={{ color: '#ef4444' }}>*</span>
        </Label>
        <Input
          id="measurement-date"
          type="date"
          value={recordedAt}
          onChange={(e) => setRecordedAt(e.target.value)}
          required
        />
      </div>

      {/* Weight */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="weight" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Scale style={{ width: '16px', height: '16px' }} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="height" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Ruler style={{ width: '16px', height: '16px' }} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="head-circumference" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CircleDot style={{ width: '16px', height: '16px' }} />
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
        <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '6px' }}>
          <p style={{ fontSize: '14px', color: '#1d4ed8', margin: 0 }}>
            BMI: {calculateBMI(parseFloat(weightKg), parseFloat(heightCm))}
          </p>
        </div>
      )}

      {/* Notes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Label htmlFor="measurement-notes">메모</Label>
        <Textarea
          id="measurement-notes"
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
