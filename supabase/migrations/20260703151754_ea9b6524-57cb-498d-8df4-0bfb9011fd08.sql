-- These functions retained a direct anon grant; revoke it explicitly.
REVOKE EXECUTE ON FUNCTION public.can_view_expansion_spec(uuid, uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_active_subscription(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_view_opportunity(uuid, uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_turnkey_builder(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_shipment_owner(uuid, uuid) FROM anon;

REVOKE EXECUTE ON FUNCTION public.email_queue_dispatch() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.email_queue_wake() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.apply_verification_badge() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recompute_provider_reputation() FROM anon, authenticated;