ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS turnkey_qualifications text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS turnkey_references text;