"use client";

import { formatAge } from "@/lib/helpers";

interface AgeDisplayProps {
  birthDate: string;
  className?: string;
}

export function AgeDisplay({ birthDate, className }: AgeDisplayProps) {
  const age = formatAge(birthDate);

  return <span className={className}>{age}</span>;
}
