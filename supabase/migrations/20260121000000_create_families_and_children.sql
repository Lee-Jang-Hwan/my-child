-- Create families table
CREATE TABLE public.families (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    owner_clerk_id TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create index on owner
CREATE INDEX idx_families_owner ON public.families(owner_clerk_id);

-- Enable RLS
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;

-- RLS Policies for families
CREATE POLICY "Family owners have full access"
ON public.families FOR ALL
TO authenticated
USING (owner_clerk_id = (SELECT auth.jwt()->>'sub'))
WITH CHECK (owner_clerk_id = (SELECT auth.jwt()->>'sub'));

CREATE POLICY "Family members can view"
ON public.families FOR SELECT
TO authenticated
USING (
    id IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- Create family_members table
CREATE TABLE public.family_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    clerk_id TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'member')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    invited_by TEXT REFERENCES public.users(clerk_id),
    UNIQUE(family_id, clerk_id)
);

-- Create indexes
CREATE INDEX idx_family_members_family ON public.family_members(family_id);
CREATE INDEX idx_family_members_clerk ON public.family_members(clerk_id);

-- Enable RLS
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

-- RLS Policies for family_members
CREATE POLICY "Family owners can manage members"
ON public.family_members FOR ALL
TO authenticated
USING (
    family_id IN (
        SELECT id FROM public.families
        WHERE owner_clerk_id = (SELECT auth.jwt()->>'sub')
    )
)
WITH CHECK (
    family_id IN (
        SELECT id FROM public.families
        WHERE owner_clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Members can view their membership"
ON public.family_members FOR SELECT
TO authenticated
USING (clerk_id = (SELECT auth.jwt()->>'sub'));

-- Create children table
CREATE TABLE public.children (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    birth_date DATE NOT NULL,
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    profile_image_path TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    created_by TEXT NOT NULL REFERENCES public.users(clerk_id)
);

-- Create index
CREATE INDEX idx_children_family ON public.children(family_id);

-- Enable RLS
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;

-- RLS Policies for children
CREATE POLICY "Family members can view children"
ON public.children FOR SELECT
TO authenticated
USING (
    family_id IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Family members can create children"
ON public.children FOR INSERT
TO authenticated
WITH CHECK (
    family_id IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
    AND created_by = (SELECT auth.jwt()->>'sub')
);

CREATE POLICY "Family members can update children"
ON public.children FOR UPDATE
TO authenticated
USING (
    family_id IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
)
WITH CHECK (
    family_id IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Family owners can delete children"
ON public.children FOR DELETE
TO authenticated
USING (
    family_id IN (
        SELECT id FROM public.families
        WHERE owner_clerk_id = (SELECT auth.jwt()->>'sub')
    )
);
