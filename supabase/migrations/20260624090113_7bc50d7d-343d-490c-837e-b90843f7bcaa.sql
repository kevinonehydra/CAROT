ALTER TYPE public.dc_provider_type ADD VALUE IF NOT EXISTS 'operator';

ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS specialist_category text,
  ADD COLUMN IF NOT EXISTS operational_capacity_mw numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS planned_capacity_mw numeric NOT NULL DEFAULT 0;