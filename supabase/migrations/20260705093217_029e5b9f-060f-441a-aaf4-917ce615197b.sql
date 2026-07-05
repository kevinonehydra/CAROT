-- Remove signed-in execution from privileged helper RPCs now that the app no longer calls them.
REVOKE EXECUTE ON FUNCTION public.get_academy_contacts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_provider_contacts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_expansion_spec_contacts() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_talent_directory() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_academy_contacts() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_provider_contacts() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_expansion_spec_contacts() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_talent_directory() TO service_role;
GRANT EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) TO service_role;

-- Direct notification creation with the same relationship restrictions the old RPC enforced.
DROP POLICY IF EXISTS "Users can create authorized notifications" ON public.dc_notifications;
CREATE POLICY "Users can create authorized notifications"
ON public.dc_notifications
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND user_id IS NOT NULL
  AND length(btrim(title)) > 0
  AND (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.dc_opportunities o
      JOIN public.dc_opportunity_recipients r ON r.opportunity_id = o.id
      JOIN public.dc_providers p ON p.id = r.provider_id
      WHERE o.created_by = auth.uid()
        AND p.created_by = dc_notifications.user_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.dc_opportunity_responses resp
      JOIN public.dc_opportunities o ON o.id = resp.opportunity_id
      WHERE resp.created_by = auth.uid()
        AND o.created_by = dc_notifications.user_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.dc_provider_reviews rev
      JOIN public.dc_providers p ON p.id = rev.provider_id
      WHERE rev.reviewer_id = auth.uid()
        AND p.created_by = dc_notifications.user_id
    )
  )
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_notifications TO authenticated;
GRANT ALL ON public.dc_notifications TO service_role;

-- Non-sensitive talent directory fields only; full profile fields remain protected by RLS/column grants.
REVOKE ALL ON public.dc_talent FROM anon, authenticated;
GRANT SELECT (id, full_name, years_experience) ON public.dc_talent TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_talent TO authenticated;
GRANT ALL ON public.dc_talent TO service_role;

DROP POLICY IF EXISTS "Signed-in users can view talent directory fields" ON public.dc_talent;
CREATE POLICY "Signed-in users can view talent directory fields"
ON public.dc_talent
FOR SELECT
TO authenticated
USING (true);
