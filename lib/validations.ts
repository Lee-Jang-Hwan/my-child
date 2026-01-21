import { z } from "zod";

// Family validation schemas
export const createFamilySchema = z.object({
  name: z.string().min(1, "가족 이름을 입력해주세요").max(100, "가족 이름은 100자 이내로 입력해주세요"),
  owner_clerk_id: z.string().min(1, "소유자 ID가 필요합니다"),
});

export const inviteMemberSchema = z.object({
  family_id: z.string().uuid("올바른 가족 ID가 아닙니다"),
  clerk_id: z.string().min(1, "사용자 ID가 필요합니다"),
  role: z.enum(['owner', 'member'], {
    errorMap: () => ({ message: "역할은 owner 또는 member여야 합니다" }),
  }),
  invited_by: z.string().min(1, "초대자 ID가 필요합니다"),
});

// Child validation schemas
export const createChildSchema = z.object({
  family_id: z.string().uuid("올바른 가족 ID가 아닙니다"),
  name: z.string().min(1, "아이 이름을 입력해주세요").max(50, "이름은 50자 이내로 입력해주세요"),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜 형식이 올바르지 않습니다 (YYYY-MM-DD)"),
  gender: z.enum(['male', 'female', 'other']).optional(),
  profile_image_path: z.string().optional(),
  notes: z.string().max(500, "메모는 500자 이내로 입력해주세요").optional(),
  created_by: z.string().min(1, "작성자 ID가 필요합니다"),
});

export const updateChildSchema = z.object({
  name: z.string().min(1, "아이 이름을 입력해주세요").max(50, "이름은 50자 이내로 입력해주세요").optional(),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜 형식이 올바르지 않습니다 (YYYY-MM-DD)").optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  profile_image_path: z.string().optional(),
  notes: z.string().max(500, "메모는 500자 이내로 입력해주세요").optional(),
});

// Timeline post validation schemas
export const createPostSchema = z.object({
  child_id: z.string().uuid("올바른 아이 ID가 아닙니다"),
  author_clerk_id: z.string().min(1, "작성자 ID가 필요합니다"),
  content: z.string().max(2000, "내용은 2000자 이내로 입력해주세요").optional(),
  post_type: z.enum(['photo', 'measurement', 'hospital', 'vaccination', 'memo', 'milestone'], {
    errorMap: () => ({ message: "올바른 게시물 유형을 선택해주세요" }),
  }),
  posted_at: z.string().datetime().optional(),
  attachments: z.array(z.object({
    storage_path: z.string().min(1),
    file_name: z.string().min(1),
    file_size: z.number().positive(),
    mime_type: z.string().min(1),
  })).optional(),
});

export const updatePostSchema = z.object({
  content: z.string().max(2000, "내용은 2000자 이내로 입력해주세요").optional(),
  post_type: z.enum(['photo', 'measurement', 'hospital', 'vaccination', 'memo', 'milestone']).optional(),
  posted_at: z.string().datetime().optional(),
});

// Health record validation schemas
export const measurementDataSchema = z.object({
  weight_kg: z.number().positive("체중은 양수여야 합니다").optional(),
  height_cm: z.number().positive("키는 양수여야 합니다").optional(),
  head_circumference_cm: z.number().positive("두위는 양수여야 합니다").optional(),
  bmi: z.number().positive("BMI는 양수여야 합니다").optional(),
  notes: z.string().max(500).optional(),
});

export const hospitalVisitDataSchema = z.object({
  hospital: z.string().min(1, "병원 이름을 입력해주세요").max(100),
  doctor: z.string().max(50).optional(),
  department: z.string().max(50).optional(),
  diagnosis: z.string().min(1, "진단명을 입력해주세요").max(200),
  treatment: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  next_visit_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const vaccinationDataSchema = z.object({
  vaccine_name: z.string().min(1, "백신 이름을 입력해주세요").max(100),
  dose_number: z.number().int().positive("차수는 양의 정수여야 합니다"),
  batch_number: z.string().max(50).optional(),
  administered_by: z.string().max(50).optional(),
  location: z.string().max(100).optional(),
  next_due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  reactions: z.string().max(500).optional(),
});

export const medicationDataSchema = z.object({
  medicine_name: z.string().min(1, "약 이름을 입력해주세요").max(100),
  dosage: z.string().min(1, "복용량을 입력해주세요").max(50),
  frequency: z.string().min(1, "복용 빈도를 입력해주세요").max(100),
  duration_days: z.number().int().positive().optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜 형식이 올바르지 않습니다"),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  reason: z.string().max(200).optional(),
  prescribing_doctor: z.string().max(50).optional(),
});

export const createHealthRecordSchema = z.object({
  post_id: z.string().uuid("올바른 게시물 ID가 아닙니다"),
  record_type: z.enum(['measurement', 'hospital_visit', 'vaccination', 'medication'], {
    errorMap: () => ({ message: "올바른 기록 유형을 선택해주세요" }),
  }),
  data: z.union([
    measurementDataSchema,
    hospitalVisitDataSchema,
    vaccinationDataSchema,
    medicationDataSchema,
  ]),
  recorded_at: z.string().datetime("올바른 날짜 형식이 아닙니다"),
});

export const updateHealthRecordSchema = z.object({
  data: z.union([
    measurementDataSchema,
    hospitalVisitDataSchema,
    vaccinationDataSchema,
    medicationDataSchema,
  ]).optional(),
  recorded_at: z.string().datetime().optional(),
});

// File upload validation
export const uploadFileSchema = z.object({
  file: z.instanceof(File, { message: "파일을 선택해주세요" }),
  maxSize: z.number().default(2 * 1024 * 1024), // 2MB
  allowedTypes: z.array(z.string()).default(['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
});

// Helper function to validate file
export function validateFile(file: File, maxSize: number = 2 * 1024 * 1024) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

  if (file.size > maxSize) {
    throw new Error(`파일 크기는 ${maxSize / 1024 / 1024}MB 이하여야 합니다`);
  }

  if (!allowedTypes.includes(file.type)) {
    throw new Error('지원하지 않는 파일 형식입니다. JPEG, PNG, WebP, HEIC 형식만 가능합니다');
  }

  return true;
}
