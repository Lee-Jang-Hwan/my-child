// Health record types

export type HealthRecordType = 'measurement' | 'hospital_visit' | 'vaccination' | 'medication';

export interface HealthRecord {
  id: string;
  post_id: string;
  record_type: HealthRecordType;
  data: MeasurementData | HospitalVisitData | VaccinationData | MedicationData;
  recorded_at: string;
  created_at: string;
  updated_at: string;
}

// JSONB data structures for each record type

export interface MeasurementData {
  weight_kg?: number;
  height_cm?: number;
  head_circumference_cm?: number;
  bmi?: number;
  notes?: string;
}

export interface HospitalVisitData {
  hospital: string;
  doctor?: string;
  department?: string;
  diagnosis: string;
  treatment?: string;
  notes?: string;
  next_visit_date?: string; // ISO date string
}

export interface VaccinationData {
  vaccine_name: string;
  dose_number: number;
  batch_number?: string;
  administered_by?: string;
  location?: string; // Hospital/Clinic name
  next_due_date?: string; // ISO date string
  reactions?: string;
}

export interface MedicationData {
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration_days?: number;
  start_date: string; // ISO date string
  end_date?: string; // ISO date string
  reason?: string;
  prescribing_doctor?: string;
}

export interface CreateHealthRecordInput {
  post_id: string;
  record_type: HealthRecordType;
  data: MeasurementData | HospitalVisitData | VaccinationData | MedicationData;
  recorded_at: string;
}

export interface UpdateHealthRecordInput {
  data?: MeasurementData | HospitalVisitData | VaccinationData | MedicationData;
  recorded_at?: string;
}

// Type guards
export function isMeasurementData(data: any): data is MeasurementData {
  return 'weight_kg' in data || 'height_cm' in data || 'head_circumference_cm' in data;
}

export function isHospitalVisitData(data: any): data is HospitalVisitData {
  return 'hospital' in data && 'diagnosis' in data;
}

export function isVaccinationData(data: any): data is VaccinationData {
  return 'vaccine_name' in data && 'dose_number' in data;
}

export function isMedicationData(data: any): data is MedicationData {
  return 'medicine_name' in data && 'dosage' in data && 'frequency' in data;
}
