-- Rebuild the public provider view without the contact_person column.
DROP VIEW IF EXISTS public.dc_providers_public;
CREATE VIEW public.dc_providers_public AS
SELECT
  id,
  created_by,
  company_name,
  provider_type,
  continent,
  country,
  years_experience,
  project_count,
  total_project_value,
  capabilities,
  description,
  website,
  evidence_links,
  score,
  is_leader,
  created_at,
  updated_at,
  specialist_category,
  operational_capacity_mw,
  planned_capacity_mw,
  regions_served,
  established_year,
  company_size,
  ownership_type,
  verified,
  capability_tags,
  dc_experience,
  standards_familiarity,
  capacity_bands,
  delivery_modes,
  evidence_types,
  sectors_served,
  maturity_level,
  reach,
  availability,
  verification_badges,
  ownership_attributes,
  avg_rating,
  review_count,
  turnkey_qualified,
  tier_designers,
  turnkey_build_count,
  turnkey_evidence,
  contracted_by,
  contracted_project_count,
  turnkey_qualifications,
  turnkey_references,
  turnkey_reference_contacts,
  evidence_library_links,
  freight_types,
  logo_url
FROM public.dc_providers;

GRANT SELECT ON public.dc_providers_public TO anon, authenticated;
GRANT ALL ON public.dc_providers_public TO service_role;

-- Stop direct public reads on the provider base table; public browsing uses the safe view above.
DROP POLICY IF EXISTS "Provider listings are publicly discoverable" ON public.dc_providers;
DROP POLICY IF EXISTS "Provider listings are viewable through safe public view" ON public.dc_providers;
REVOKE ALL ON public.dc_providers FROM anon;
REVOKE SELECT ON public.dc_providers FROM authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_providers TO authenticated;
GRANT ALL ON public.dc_providers TO service_role;

-- Remove overbroad talent base-table visibility.
DROP POLICY IF EXISTS "Signed-in users can view talent directory fields" ON public.dc_talent;
REVOKE SELECT ON public.dc_talent FROM anon, authenticated;
GRANT SELECT (id, full_name, years_experience) ON public.dc_talent TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_talent TO authenticated;
GRANT ALL ON public.dc_talent TO service_role;
