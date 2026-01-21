-- Create health_records table
CREATE TABLE public.health_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES public.timeline_posts(id) ON DELETE CASCADE,
    record_type TEXT NOT NULL CHECK (record_type IN ('measurement', 'hospital_visit', 'vaccination', 'medication')),
    data JSONB NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX idx_health_records_post ON public.health_records(post_id);
CREATE INDEX idx_health_records_type ON public.health_records(record_type);
CREATE INDEX idx_health_records_recorded_at ON public.health_records(recorded_at DESC);

-- Enable RLS
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for health_records
CREATE POLICY "Family members can view health records"
ON public.health_records FOR SELECT
TO authenticated
USING (
    post_id IN (
        SELECT tp.id FROM public.timeline_posts tp
        INNER JOIN public.children c ON tp.child_id = c.id
        INNER JOIN public.family_members fm ON c.family_id = fm.family_id
        WHERE fm.clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Post authors can manage health records"
ON public.health_records FOR ALL
TO authenticated
USING (
    post_id IN (
        SELECT id FROM public.timeline_posts
        WHERE author_clerk_id = (SELECT auth.jwt()->>'sub')
    )
)
WITH CHECK (
    post_id IN (
        SELECT id FROM public.timeline_posts
        WHERE author_clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- Add comments for JSONB data structure examples
COMMENT ON COLUMN public.health_records.data IS 'JSONB structure varies by record_type:
- measurement: {"weight_kg": number, "height_cm": number, "head_circumference_cm": number, "bmi": number, "notes": string}
- hospital_visit: {"hospital": string, "doctor": string, "department": string, "diagnosis": string, "treatment": string, "notes": string, "next_visit_date": string}
- vaccination: {"vaccine_name": string, "dose_number": number, "batch_number": string, "administered_by": string, "location": string, "next_due_date": string, "reactions": string}
- medication: {"medicine_name": string, "dosage": string, "frequency": string, "duration_days": number, "start_date": string, "end_date": string, "reason": string, "prescribing_doctor": string}';
