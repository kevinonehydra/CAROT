DROP POLICY IF EXISTS "Users can view their own org" ON public.organizations;

CREATE POLICY "Users can view their own org"
ON public.organizations
FOR SELECT
TO authenticated
USING (
  id = get_user_org_id(auth.uid())
  OR created_by = auth.uid()
);