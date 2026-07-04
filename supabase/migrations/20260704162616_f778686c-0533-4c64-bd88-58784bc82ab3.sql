-- Restrict internal SECURITY DEFINER helper functions so signed-in users
-- cannot call them directly. They are only used inside RLS policies, which
-- evaluate as the policy owner, so revoking direct EXECUTE is safe.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_user_org_id(uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_turnkey_builder(uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_shipment_owner(uuid, uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_opportunity(uuid, uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_expansion_spec(uuid, uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_assign_profile_org(uuid, uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_active_subscription(uuid) FROM anon, authenticated;

-- Protect reviewer identity: reviewer_id (a user UUID) must not be readable by
-- clients. reviewer_name remains public for display.
REVOKE SELECT ON public.dc_provider_reviews FROM anon, authenticated;
GRANT SELECT (id, provider_id, reviewer_name, rating, quality_rating, communication_rating, timeliness_rating, title, comment, opportunity_id, evidence_link, created_at, updated_at) ON public.dc_provider_reviews TO anon, authenticated;
GRANT SELECT (reviewer_id) ON public.dc_provider_reviews TO service_role;