ALTER TABLE public.dc_providers ADD COLUMN IF NOT EXISTS logo_url text;

CREATE POLICY "Authenticated can upload logos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'logos');

CREATE POLICY "Authenticated can update own logos"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'logos' AND owner = auth.uid());