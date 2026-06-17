CREATE OR REPLACE FUNCTION public.can_assign_profile_org(_user_id uuid, _new_org uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    -- No org set, or unchanged from the stored value: always allowed
    _new_org IS NULL
    OR _new_org = (SELECT organization_id FROM public.profiles WHERE user_id = _user_id)
    -- Newly linking: only to an org the user created or was invited to
    OR EXISTS (
      SELECT 1 FROM public.organizations
      WHERE id = _new_org AND created_by = _user_id
    )
    OR EXISTS (
      SELECT 1 FROM public.invitations
      WHERE organization_id = _new_org
        AND lower(email) = lower((SELECT email FROM auth.users WHERE id = _user_id))
        AND status = 'pending'
    )
$$;

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (
  user_id = auth.uid()
  AND public.can_assign_profile_org(auth.uid(), organization_id)
);