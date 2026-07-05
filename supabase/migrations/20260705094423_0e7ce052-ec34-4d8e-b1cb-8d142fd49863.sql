-- Owner-only SELECT on dc_providers base table (public browsing uses the public view).
CREATE POLICY "Owners can view their own provider listing"
ON public.dc_providers
FOR SELECT
TO authenticated
USING (auth.uid() = created_by);

-- custom_sections UPDATE: prevent moving a row into another org.
DROP POLICY IF EXISTS "Users can update custom sections in their org" ON public.custom_sections;
CREATE POLICY "Users can update custom sections in their org"
ON public.custom_sections
FOR UPDATE
TO authenticated
USING (organization_id = public.get_user_org_id(auth.uid()))
WITH CHECK (organization_id = public.get_user_org_id(auth.uid()));

-- email_send_state: restrict to service_role grantee explicitly.
DROP POLICY IF EXISTS "Service role can manage send state" ON public.email_send_state;
CREATE POLICY "Service role can manage send state"
ON public.email_send_state
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);