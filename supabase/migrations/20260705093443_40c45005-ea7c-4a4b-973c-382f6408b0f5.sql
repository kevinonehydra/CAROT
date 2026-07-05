-- Academy listings: remove unrestricted public base-table reads that expose contact fields.
DROP POLICY IF EXISTS "Anyone can view academy listings" ON public.dc_academy_listings;
DROP POLICY IF EXISTS "Signed-in users can view academy listing directory" ON public.dc_academy_listings;
CREATE POLICY "Signed-in users can view academy listing directory"
ON public.dc_academy_listings
FOR SELECT
TO authenticated
USING (true);

REVOKE SELECT ON public.dc_academy_listings FROM anon, authenticated;
GRANT SELECT (
  id, user_id, org_name, org_type, description, website, country, region, logo_url,
  focus_areas, programs, verified, created_at, updated_at
) ON public.dc_academy_listings TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_academy_listings TO authenticated;
GRANT ALL ON public.dc_academy_listings TO service_role;

-- Logo storage: restrict writes to the user's own top-level folder.
DROP POLICY IF EXISTS "Authenticated can upload logos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated can update own logos" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload logos" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update logos" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete logos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload logos in their own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can update logos in their own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete logos in their own folder" ON storage.objects;

CREATE POLICY "Users can upload logos in their own folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'logos'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);

CREATE POLICY "Users can update logos in their own folder"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'logos'
  AND (storage.foldername(name))[1] = (auth.uid())::text
)
WITH CHECK (
  bucket_id = 'logos'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);

CREATE POLICY "Users can delete logos in their own folder"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'logos'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);
