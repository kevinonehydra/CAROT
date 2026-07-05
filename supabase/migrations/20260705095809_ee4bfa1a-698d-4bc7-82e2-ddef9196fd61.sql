-- =============================================================
-- 1 & 2. dc_providers: prevent providers self-setting trust signals
--        (verified / is_leader / badges / turnkey_qualified / ratings / score)
-- Enforce column-level write privileges. Trust columns are written only by
-- SECURITY DEFINER triggers/functions (apply_verification_badge,
-- compute_dc_provider_score, recompute_provider_reputation) running as the
-- table owner, which bypass these column grants.
-- =============================================================

REVOKE INSERT, UPDATE ON public.dc_providers FROM authenticated;

GRANT INSERT (
  created_by, company_name, provider_type, continent, country,
  years_experience, project_count, total_project_value, capabilities,
  description, website, evidence_links, address, phone, email,
  specialist_category, operational_capacity_mw, planned_capacity_mw,
  regions_served, established_year, company_size, ownership_type,
  contact_person, capability_tags, dc_experience, standards_familiarity,
  capacity_bands, delivery_modes, evidence_types, sectors_served,
  maturity_level, reach, availability, ownership_attributes, tier_designers,
  turnkey_build_count, contracted_by, contracted_project_count,
  turnkey_reference_contacts, evidence_library_links, freight_types, logo_url
) ON public.dc_providers TO authenticated;

GRANT UPDATE (
  company_name, provider_type, continent, country,
  years_experience, project_count, total_project_value, capabilities,
  description, website, evidence_links, address, phone, email,
  specialist_category, operational_capacity_mw, planned_capacity_mw,
  regions_served, established_year, company_size, ownership_type,
  contact_person, capability_tags, dc_experience, standards_familiarity,
  capacity_bands, delivery_modes, evidence_types, sectors_served,
  maturity_level, reach, availability, ownership_attributes, tier_designers,
  turnkey_build_count, contracted_by, contracted_project_count,
  turnkey_reference_contacts, evidence_library_links, freight_types, logo_url
) ON public.dc_providers TO authenticated;

-- Ensure service_role retains full access for admin/edge-function paths.
GRANT ALL ON public.dc_providers TO service_role;

-- =============================================================
-- 3. invitations: prevent role escalation on self-acceptance.
-- A user matched by email may only flip status -> accepted; column-level
-- grants forbid them from touching role / organization_id / email / etc.
-- =============================================================

REVOKE UPDATE ON public.invitations FROM authenticated;
GRANT UPDATE (status) ON public.invitations TO authenticated;
GRANT ALL ON public.invitations TO service_role;
