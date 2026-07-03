-- 1) Restrict provider contact details: only owners and turnkey builders can read full provider rows
DROP POLICY IF EXISTS "Public can view provider passports" ON public.dc_providers;
DROP POLICY IF EXISTS "Signed-in users can view providers" ON public.dc_providers;

CREATE POLICY "Owners and turnkey builders view full provider rows"
ON public.dc_providers
FOR SELECT
USING (auth.uid() = created_by OR public.is_turnkey_builder(auth.uid()));

-- Public/discovery view that masks contact details (email, phone, address)
-- Runs with definer rights (security_invoker = false) so it can serve discovery
-- data while contact fields are only revealed to owners and turnkey builders.
CREATE OR REPLACE VIEW public.dc_providers_public
WITH (security_invoker = false) AS
SELECT
  id, created_by, company_name, provider_type, continent, country,
  years_experience, project_count, total_project_value, capabilities,
  description, website, evidence_links, score, is_leader, created_at, updated_at,
  CASE WHEN auth.uid() = created_by OR public.is_turnkey_builder(auth.uid()) THEN address END AS address,
  CASE WHEN auth.uid() = created_by OR public.is_turnkey_builder(auth.uid()) THEN phone END AS phone,
  CASE WHEN auth.uid() = created_by OR public.is_turnkey_builder(auth.uid()) THEN email END AS email,
  specialist_category, operational_capacity_mw, planned_capacity_mw, regions_served,
  established_year, company_size, ownership_type, contact_person, verified,
  capability_tags, dc_experience, standards_familiarity, capacity_bands, delivery_modes,
  evidence_types, sectors_served, maturity_level, reach, availability, verification_badges,
  ownership_attributes, avg_rating, review_count, turnkey_qualified, tier_designers,
  turnkey_build_count, turnkey_evidence, contracted_by, contracted_project_count,
  turnkey_qualifications, turnkey_references, turnkey_reference_contacts,
  evidence_library_links, freight_types, logo_url
FROM public.dc_providers;

GRANT SELECT ON public.dc_providers_public TO anon, authenticated;

-- 2) Restrict spec-documents bucket reads to the owning user's folder
DROP POLICY IF EXISTS "Authenticated users can read spec documents" ON storage.objects;
CREATE POLICY "Users read their own spec documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'spec-documents'
  AND (storage.foldername(name))[1] = (auth.uid())::text
);

-- 3) Set a fixed search_path on functions that were missing it
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;

-- 4) Prevent anonymous (public) execution of SECURITY DEFINER functions.
-- Re-grant EXECUTE only to the roles that legitimately need each function.

-- RLS helper functions used during authenticated queries
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.get_user_org_id(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_org_id(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_turnkey_builder(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_turnkey_builder(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_shipment_owner(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_shipment_owner(uuid, uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_expansion_spec(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_view_expansion_spec(uuid, uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_opportunity(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_view_opportunity(uuid, uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.has_active_subscription(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_active_subscription(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.can_assign_profile_org(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_assign_profile_org(uuid, uuid) TO authenticated;

-- Trigger-only functions: no direct execution needed by any API role
REVOKE EXECUTE ON FUNCTION public.apply_verification_badge() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.recompute_provider_reputation() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.compute_dc_provider_score() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.assign_admin_role_on_org_link() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.validate_profile_org_assignment() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.email_queue_wake() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.email_queue_dispatch() FROM PUBLIC;

-- Queue helpers: used by the service role / edge functions only
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) TO service_role;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_email(text, bigint) TO service_role;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) TO service_role;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) TO service_role;