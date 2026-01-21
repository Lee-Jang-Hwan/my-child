"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { HealthChart } from "@/components/health/health-chart";
import { HealthSummary } from "@/components/health/health-summary";
import { MeasurementForm } from "@/components/health/measurement-form";
import { HospitalVisitForm } from "@/components/health/hospital-visit-form";
import { VaccinationForm } from "@/components/health/vaccination-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Scale,
  Building2,
  Syringe,
  Loader2,
} from "lucide-react";
import {
  getMeasurementHistory,
  getVaccinationRecords,
  getHealthRecordsByChildId,
  getLatestMeasurement,
} from "@/actions/health-records";
import { getChildById } from "@/actions/children";
import type { MeasurementData, VaccinationData, HealthRecord } from "@/types/health";
import type { Child } from "@/types/child";

type FormType = "measurement" | "hospital" | "vaccination" | null;

export default function HealthPage({
  params,
}: {
  params: Promise<{ childId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [child, setChild] = useState<Child | null>(null);
  const [measurements, setMeasurements] = useState<
    (MeasurementData & { recorded_at: string })[]
  >([]);
  const [vaccinations, setVaccinations] = useState<
    (VaccinationData & { recorded_at: string; id: string })[]
  >([]);
  const [recentRecords, setRecentRecords] = useState<(HealthRecord & { post: any })[]>(
    []
  );
  const [latestMeasurement, setLatestMeasurement] = useState<
    (MeasurementData & { recorded_at: string }) | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [activeForm, setActiveForm] = useState<FormType>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        childResult,
        measurementResult,
        vaccinationResult,
        recordsResult,
        latestMeasurementResult,
      ] = await Promise.all([
        getChildById(resolvedParams.childId),
        getMeasurementHistory(resolvedParams.childId),
        getVaccinationRecords(resolvedParams.childId),
        getHealthRecordsByChildId(resolvedParams.childId, { limit: 10 }),
        getLatestMeasurement(resolvedParams.childId),
      ]);

      if (childResult.success && childResult.child) {
        setChild(childResult.child);
      }

      if (measurementResult.success && measurementResult.data) {
        setMeasurements(measurementResult.data);
      }

      if (vaccinationResult.success && vaccinationResult.data) {
        setVaccinations(vaccinationResult.data);
      }

      if (recordsResult.success && recordsResult.data) {
        setRecentRecords(recordsResult.data.records);
      }

      if (latestMeasurementResult.success) {
        setLatestMeasurement(latestMeasurementResult.data || null);
      }
    } catch (error) {
      console.error("Failed to load health data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted) {
      loadData();
    }
  }, [resolvedParams.childId, mounted]);

  const handleFormSuccess = () => {
    setActiveForm(null);
    loadData();
  };

  if (!mounted || loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', color: '#000' }}>
        <MobileHeader title="건강 기록" showBack />
        <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ height: '32px', width: '128px', background: '#f3f4f6', borderRadius: '4px', animation: 'pulse 2s infinite' }} />
          <div style={{ height: '192px', width: '100%', background: '#f3f4f6', borderRadius: '8px', animation: 'pulse 2s infinite' }} />
          <div style={{ height: '128px', width: '100%', background: '#f3f4f6', borderRadius: '8px', animation: 'pulse 2s infinite' }} />
          <div style={{ height: '128px', width: '100%', background: '#f3f4f6', borderRadius: '8px', animation: 'pulse 2s infinite' }} />
        </main>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', color: '#000' }}>
      <MobileHeader
        title={child ? `${child.name}의 건강 기록` : "건강 기록"}
        showBack
      />

      <main style={{ flex: 1, padding: '16px', paddingBottom: '96px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Quick Actions */}
        <Card>
          <CardHeader style={{ paddingBottom: '8px' }}>
            <CardTitle style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus style={{ width: '20px', height: '20px' }} />
              기록 추가
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <Button
                variant="outline"
                style={{ display: 'flex', flexDirection: 'column', height: 'auto', padding: '12px', gap: '4px' }}
                onClick={() => setActiveForm("measurement")}
              >
                <Scale style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
                <span style={{ fontSize: '12px' }}>신체 측정</span>
              </Button>
              <Button
                variant="outline"
                style={{ display: 'flex', flexDirection: 'column', height: 'auto', padding: '12px', gap: '4px' }}
                onClick={() => setActiveForm("hospital")}
              >
                <Building2 style={{ width: '20px', height: '20px', color: '#f97316' }} />
                <span style={{ fontSize: '12px' }}>병원 방문</span>
              </Button>
              <Button
                variant="outline"
                style={{ display: 'flex', flexDirection: 'column', height: 'auto', padding: '12px', gap: '4px' }}
                onClick={() => setActiveForm("vaccination")}
              >
                <Syringe style={{ width: '20px', height: '20px', color: '#22c55e' }} />
                <span style={{ fontSize: '12px' }}>예방접종</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Growth Chart */}
        <HealthChart
          measurements={measurements}
          childBirthDate={child?.birth_date}
        />

        {/* Health Summary */}
        <HealthSummary
          latestMeasurement={latestMeasurement}
          recentVaccinations={vaccinations}
          recentRecords={recentRecords}
        />
      </main>

      {/* Measurement Form Dialog */}
      <Dialog
        open={activeForm === "measurement"}
        onOpenChange={(open) => !open && setActiveForm(null)}
      >
        <DialogContent style={{ maxWidth: '448px', maxHeight: '90vh', overflowY: 'auto' }}>
          <DialogHeader>
            <DialogTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
              신체 측정 기록
            </DialogTitle>
          </DialogHeader>
          <MeasurementForm
            childId={resolvedParams.childId}
            onSuccess={handleFormSuccess}
            onCancel={() => setActiveForm(null)}
          />
        </DialogContent>
      </Dialog>

      {/* Hospital Visit Form Dialog */}
      <Dialog
        open={activeForm === "hospital"}
        onOpenChange={(open) => !open && setActiveForm(null)}
      >
        <DialogContent style={{ maxWidth: '448px', maxHeight: '90vh', overflowY: 'auto' }}>
          <DialogHeader>
            <DialogTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Building2 style={{ width: '20px', height: '20px', color: '#f97316' }} />
              병원 방문 기록
            </DialogTitle>
          </DialogHeader>
          <HospitalVisitForm
            childId={resolvedParams.childId}
            onSuccess={handleFormSuccess}
            onCancel={() => setActiveForm(null)}
          />
        </DialogContent>
      </Dialog>

      {/* Vaccination Form Dialog */}
      <Dialog
        open={activeForm === "vaccination"}
        onOpenChange={(open) => !open && setActiveForm(null)}
      >
        <DialogContent style={{ maxWidth: '448px', maxHeight: '90vh', overflowY: 'auto' }}>
          <DialogHeader>
            <DialogTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Syringe style={{ width: '20px', height: '20px', color: '#22c55e' }} />
              예방접종 기록
            </DialogTitle>
          </DialogHeader>
          <VaccinationForm
            childId={resolvedParams.childId}
            onSuccess={handleFormSuccess}
            onCancel={() => setActiveForm(null)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
