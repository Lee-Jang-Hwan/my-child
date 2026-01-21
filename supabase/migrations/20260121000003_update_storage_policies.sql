-- Update storage policies for family-based access control

-- DROP existing policies (from old user-based system)
DROP POLICY IF EXISTS "Users can upload to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;

-- NEW POLICIES for family-based access
-- Storage path structure: families/{family_id}/children/{child_id}/...

-- INSERT: Family members can upload to their family's folders
CREATE POLICY "Family members can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = 'families'
    AND (storage.foldername(name))[2]::uuid IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- SELECT: Family members can view their family's files
CREATE POLICY "Family members can view files"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = 'families'
    AND (storage.foldername(name))[2]::uuid IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- DELETE: Family members can delete files
CREATE POLICY "Family members can delete files"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = 'families'
    AND (storage.foldername(name))[2]::uuid IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);

-- UPDATE: Family members can update metadata
CREATE POLICY "Family members can update files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = 'families'
    AND (storage.foldername(name))[2]::uuid IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
)
WITH CHECK (
    bucket_id = 'uploads'
    AND (storage.foldername(name))[1] = 'families'
    AND (storage.foldername(name))[2]::uuid IN (
        SELECT family_id FROM public.family_members
        WHERE clerk_id = (SELECT auth.jwt()->>'sub')
    )
);
