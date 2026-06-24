-- Subscription flag on profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_active boolean NOT NULL DEFAULT false;

-- Document attachment on expansion specs
ALTER TABLE public.dc_expansion_specs ADD COLUMN IF NOT EXISTS document_path text;
ALTER TABLE public.dc_expansion_specs ADD COLUMN IF NOT EXISTS document_name text;

-- Security definer to check current user's subscription status
CREATE OR REPLACE FUNCTION public.has_active_subscription(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT subscription_active FROM public.profiles WHERE user_id = _user_id), false)
$$;

-- Storage policies for the private spec-documents bucket.
-- Upload: authenticated users into their own user-id folder.
CREATE POLICY "Users upload their own spec documents"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'spec-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Update/delete own files
CREATE POLICY "Users manage their own spec documents"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'spec-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete their own spec documents"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'spec-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Read: any authenticated user can read (preview is faint; full download is gated in-app by subscription).
CREATE POLICY "Authenticated users can read spec documents"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'spec-documents');