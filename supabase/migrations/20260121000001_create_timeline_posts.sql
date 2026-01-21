-- Create timeline_posts table
CREATE TABLE public.timeline_posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
    author_clerk_id TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
    content TEXT,
    post_type TEXT NOT NULL CHECK (post_type IN ('photo', 'measurement', 'hospital', 'vaccination', 'memo', 'milestone')),
    posted_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX idx_timeline_posts_child ON public.timeline_posts(child_id);
CREATE INDEX idx_timeline_posts_posted_at ON public.timeline_posts(posted_at DESC);

-- Enable RLS
ALTER TABLE public.timeline_posts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for timeline_posts
CREATE POLICY "Family members can view timeline posts"
ON public.timeline_posts FOR SELECT
TO authenticated
USING (
    child_id IN (
        SELECT c.id FROM public.children c
        INNER JOIN public.family_members fm ON c.family_id = fm.family_id
        WHERE fm.clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Family members can create timeline posts"
ON public.timeline_posts FOR INSERT
TO authenticated
WITH CHECK (
    child_id IN (
        SELECT c.id FROM public.children c
        INNER JOIN public.family_members fm ON c.family_id = fm.family_id
        WHERE fm.clerk_id = (SELECT auth.jwt()->>'sub')
    )
    AND author_clerk_id = (SELECT auth.jwt()->>'sub')
);

CREATE POLICY "Authors can update their posts"
ON public.timeline_posts FOR UPDATE
TO authenticated
USING (author_clerk_id = (SELECT auth.jwt()->>'sub'))
WITH CHECK (author_clerk_id = (SELECT auth.jwt()->>'sub'));

CREATE POLICY "Authors or owners can delete posts"
ON public.timeline_posts FOR DELETE
TO authenticated
USING (
    author_clerk_id = (SELECT auth.jwt()->>'sub')
    OR child_id IN (
        SELECT c.id FROM public.children c
        INNER JOIN public.families f ON c.family_id = f.id
        WHERE f.owner_clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- Create post_attachments table
CREATE TABLE public.post_attachments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES public.timeline_posts(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    mime_type TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create index
CREATE INDEX idx_post_attachments_post ON public.post_attachments(post_id);

-- Enable RLS
ALTER TABLE public.post_attachments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for post_attachments
CREATE POLICY "Family members can view attachments"
ON public.post_attachments FOR SELECT
TO authenticated
USING (
    post_id IN (
        SELECT tp.id FROM public.timeline_posts tp
        INNER JOIN public.children c ON tp.child_id = c.id
        INNER JOIN public.family_members fm ON c.family_id = fm.family_id
        WHERE fm.clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

CREATE POLICY "Post authors can manage attachments"
ON public.post_attachments FOR ALL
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
