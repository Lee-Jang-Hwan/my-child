"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Scale,
  Ruler,
  CircleDot,
  Building2,
  Syringe,
  Calendar,
  ChevronRight,
} from "lucide-react";
import type { MeasurementData, VaccinationData, HospitalVisitData } from "@/types/health";
import type { HealthRecord } from "@/types/health";

interface HealthSummaryProps {
  latestMeasurement?: (MeasurementData & { recorded_at: string }) | null;
  recentVaccinations?: (VaccinationData & { recorded_at: string; id: string })[];
  recentRecords?: (HealthRecord & { post: any })[];
  onViewAll?: () => void;
}

export function HealthSummary({
  latestMeasurement,
  recentVaccinations = [],
  recentRecords = [],
  onViewAll,
}: HealthSummaryProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getRecordTypeLabel = (type: string) => {
    switch (type) {
      case "measurement":
        return "신체 측정";
      case "hospital_visit":
        return "병원 방문";
      case "vaccination":
        return "예방접종";
      case "medication":
        return "투약 기록";
      default:
        return type;
    }
  };

  const getRecordTypeColor = (type: string) => {
    switch (type) {
      case "measurement":
        return "bg-blue-100 text-blue-800";
      case "hospital_visit":
        return "bg-orange-100 text-orange-800";
      case "vaccination":
        return "bg-green-100 text-green-800";
      case "medication":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4">
      {/* Latest Measurement Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Scale className="h-5 w-5 text-blue-500" />
            최근 신체 측정
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latestMeasurement ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                {latestMeasurement.weight_kg !== undefined && (
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Scale className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-semibold">
                      {latestMeasurement.weight_kg}
                      <span className="text-xs font-normal ml-0.5">kg</span>
                    </p>
                    <p className="text-xs text-muted-foreground">체중</p>
                  </div>
                )}
                {latestMeasurement.height_cm !== undefined && (
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <Ruler className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-semibold">
                      {latestMeasurement.height_cm}
                      <span className="text-xs font-normal ml-0.5">cm</span>
                    </p>
                    <p className="text-xs text-muted-foreground">키</p>
                  </div>
                )}
                {latestMeasurement.head_circumference_cm !== undefined && (
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <CircleDot className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-semibold">
                      {latestMeasurement.head_circumference_cm}
                      <span className="text-xs font-normal ml-0.5">cm</span>
                    </p>
                    <p className="text-xs text-muted-foreground">머리둘레</p>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground text-center">
                측정일: {formatDate(latestMeasurement.recorded_at)}
              </p>
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">아직 측정 기록이 없습니다</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Vaccinations Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Syringe className="h-5 w-5 text-green-500" />
            최근 예방접종
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentVaccinations.length > 0 ? (
            <div className="space-y-2">
              {recentVaccinations.slice(0, 3).map((vaccination) => (
                <div
                  key={vaccination.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-sm">{vaccination.vaccine_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {vaccination.dose_number}차 접종
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {formatDate(vaccination.recorded_at)}
                    </p>
                    {vaccination.next_due_date && (
                      <p className="text-xs text-blue-600">
                        다음: {formatDate(vaccination.next_due_date)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">아직 접종 기록이 없습니다</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Health Records Card */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-500" />
              최근 건강 기록
            </CardTitle>
            {onViewAll && recentRecords.length > 0 && (
              <button
                onClick={onViewAll}
                className="text-sm text-primary flex items-center gap-1 hover:underline"
              >
                전체보기
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {recentRecords.length > 0 ? (
            <div className="space-y-2">
              {recentRecords.slice(0, 5).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={getRecordTypeColor(record.record_type)}
                    >
                      {getRecordTypeLabel(record.record_type)}
                    </Badge>
                    <span className="text-sm truncate max-w-[150px]">
                      {record.record_type === "measurement" && (
                        <>
                          {(record.data as MeasurementData).weight_kg &&
                            `${(record.data as MeasurementData).weight_kg}kg`}
                          {(record.data as MeasurementData).weight_kg &&
                            (record.data as MeasurementData).height_cm &&
                            ", "}
                          {(record.data as MeasurementData).height_cm &&
                            `${(record.data as MeasurementData).height_cm}cm`}
                        </>
                      )}
                      {record.record_type === "hospital_visit" && (
                        <>{(record.data as HospitalVisitData).hospital}</>
                      )}
                      {record.record_type === "vaccination" && (
                        <>
                          {(record.data as VaccinationData).vaccine_name}{" "}
                          {(record.data as VaccinationData).dose_number}차
                        </>
                      )}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(record.recorded_at)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">아직 건강 기록이 없습니다</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
