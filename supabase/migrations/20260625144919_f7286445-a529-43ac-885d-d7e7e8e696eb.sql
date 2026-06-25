-- Part 1: Capability Passport fields on providers
ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS regions_served text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS established_year integer,
  ADD COLUMN IF NOT EXISTS company_size text,
  ADD COLUMN IF NOT EXISTS ownership_type text,
  ADD COLUMN IF NOT EXISTS contact_person text,
  ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS capability_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS dc_experience text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS standards_familiarity text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS capacity_bands text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS delivery_modes text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS evidence_types text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS sectors_served text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS maturity_level text,
  ADD COLUMN IF NOT EXISTS reach text,
  ADD COLUMN IF NOT EXISTS availability text,
  ADD COLUMN IF NOT EXISTS verification_badges text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS ownership_attributes text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.dc_providers.maturity_level IS 'Emerging Specialist | Verified Local Contractor | Regional Specialist | Enterprise Provider | Turnkey Delivery Partner | Global Strategic Partner';
COMMENT ON COLUMN public.dc_providers.reach IS 'local | regional | global | emerging';