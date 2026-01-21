"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale, Ruler, TrendingUp } from "lucide-react";
import type { MeasurementData } from "@/types/health";

interface HealthChartProps {
  measurements: (MeasurementData & { recorded_at: string })[];
  childBirthDate?: string;
}

type ChartType = "weight" | "height";

export function HealthChart({ measurements, childBirthDate }: HealthChartProps) {
  const [chartType, setChartType] = useState<ChartType>("weight");

  const chartData = useMemo(() => {
    if (!measurements || measurements.length === 0) return [];

    return measurements
      .filter((m) =>
        chartType === "weight" ? m.weight_kg !== undefined : m.height_cm !== undefined
      )
      .map((m) => ({
        date: new Date(m.recorded_at),
        value: chartType === "weight" ? m.weight_kg! : m.height_cm!,
        label: new Date(m.recorded_at).toLocaleDateString("ko-KR", {
          month: "short",
          day: "numeric",
        }),
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [measurements, chartType]);

  const { minValue, maxValue, valueRange } = useMemo(() => {
    if (chartData.length === 0) return { minValue: 0, maxValue: 100, valueRange: 100 };

    const values = chartData.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.1 || 5;

    return {
      minValue: Math.max(0, min - padding),
      maxValue: max + padding,
      valueRange: max - min + padding * 2 || 10,
    };
  }, [chartData]);

  const getY = (value: number): number => {
    const chartHeight = 200;
    const normalizedValue = (value - minValue) / valueRange;
    return chartHeight - normalizedValue * chartHeight;
  };

  const getX = (index: number): number => {
    const chartWidth = 300;
    const padding = 40;
    if (chartData.length === 1) return chartWidth / 2;
    return padding + (index / (chartData.length - 1)) * (chartWidth - padding * 2);
  };

  const pathD = useMemo(() => {
    if (chartData.length === 0) return "";

    return chartData
      .map((d, i) => {
        const x = getX(i);
        const y = getY(d.value);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  }, [chartData, minValue, valueRange]);

  if (measurements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            성장 차트
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>측정 기록이 없습니다</p>
            <p className="text-sm mt-1">신체 측정을 기록하면 성장 차트를 볼 수 있어요</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          성장 차트
        </CardTitle>
        <div className="flex gap-2 mt-2">
          <Button
            size="sm"
            variant={chartType === "weight" ? "default" : "outline"}
            onClick={() => setChartType("weight")}
            className="flex items-center gap-1"
          >
            <Scale className="h-4 w-4" />
            체중
          </Button>
          <Button
            size="sm"
            variant={chartType === "height" ? "default" : "outline"}
            onClick={() => setChartType("height")}
            className="flex items-center gap-1"
          >
            <Ruler className="h-4 w-4" />
            키
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>{chartType === "weight" ? "체중" : "키"} 기록이 없습니다</p>
          </div>
        ) : (
          <div className="relative">
            <svg
              viewBox="0 0 340 240"
              className="w-full h-auto"
              style={{ maxHeight: "300px" }}
            >
              {/* Y-axis labels */}
              <text x="5" y="15" className="fill-muted-foreground text-[10px]">
                {maxValue.toFixed(1)}
                {chartType === "weight" ? "kg" : "cm"}
              </text>
              <text x="5" y="105" className="fill-muted-foreground text-[10px]">
                {((maxValue + minValue) / 2).toFixed(1)}
              </text>
              <text x="5" y="195" className="fill-muted-foreground text-[10px]">
                {minValue.toFixed(1)}
              </text>

              {/* Grid lines */}
              <line
                x1="35"
                y1="10"
                x2="330"
                y2="10"
                className="stroke-muted"
                strokeWidth="0.5"
              />
              <line
                x1="35"
                y1="100"
                x2="330"
                y2="100"
                className="stroke-muted"
                strokeWidth="0.5"
              />
              <line
                x1="35"
                y1="190"
                x2="330"
                y2="190"
                className="stroke-muted"
                strokeWidth="0.5"
              />

              {/* Chart area offset */}
              <g transform="translate(20, 5)">
                {/* Line */}
                <path
                  d={pathD}
                  fill="none"
                  className="stroke-primary"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data points */}
                {chartData.map((d, i) => (
                  <g key={i}>
                    <circle
                      cx={getX(i)}
                      cy={getY(d.value)}
                      r="4"
                      className="fill-primary"
                    />
                    <circle
                      cx={getX(i)}
                      cy={getY(d.value)}
                      r="6"
                      className="fill-primary/20"
                    />
                  </g>
                ))}

                {/* X-axis labels */}
                {chartData.map((d, i) => (
                  <text
                    key={`label-${i}`}
                    x={getX(i)}
                    y={220}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[9px]"
                  >
                    {d.label}
                  </text>
                ))}
              </g>
            </svg>

            {/* Latest value highlight */}
            {chartData.length > 0 && (
              <div className="mt-4 p-3 bg-primary/5 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">최근 측정값</p>
                <p className="text-2xl font-bold text-primary">
                  {chartData[chartData.length - 1].value.toFixed(1)}
                  <span className="text-sm font-normal ml-1">
                    {chartType === "weight" ? "kg" : "cm"}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {chartData[chartData.length - 1].date.toLocaleDateString("ko-KR")}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
