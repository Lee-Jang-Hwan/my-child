// Child-related types

export type ChildGender = 'male' | 'female' | 'other';

export interface Child {
  id: string;
  family_id: string;
  name: string;
  birth_date: string; // ISO date string
  gender: ChildGender | null;
  profile_image_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface ChildWithAge extends Child {
  age_years: number;
  age_months: number;
  age_days: number;
}

export interface CreateChildInput {
  family_id: string;
  name: string;
  birth_date: string;
  gender?: ChildGender;
  profile_image_path?: string;
  notes?: string;
  created_by: string;
}

export interface UpdateChildInput {
  name?: string;
  birth_date?: string;
  gender?: ChildGender;
  profile_image_path?: string;
  notes?: string;
}
