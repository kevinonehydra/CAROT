ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS turnkey_reference_contacts jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS evidence_library_links jsonb NOT NULL DEFAULT '[]'::jsonb;