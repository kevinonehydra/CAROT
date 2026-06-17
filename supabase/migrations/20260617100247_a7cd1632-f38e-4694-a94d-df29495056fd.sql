
-- Role assignment must happen only via SECURITY DEFINER triggers / service role.
DROP POLICY IF EXISTS "Admins can insert roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete roles in their org" ON public.user_roles;

-- Trigger-only SECURITY DEFINER functions should not be directly callable by clients.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assign_admin_role_on_org_link() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_profile_org_assignment() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated;
