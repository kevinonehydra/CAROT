
-- Drop restrictive insert policy and replace with one that allows any authenticated user without an org
DROP POLICY "Admins can insert orgs" ON public.organizations;

CREATE POLICY "Authenticated users can create an org if they don't have one"
  ON public.organizations FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND organization_id IS NOT NULL
    )
  );

-- Allow profiles insert for the trigger (it runs as SECURITY DEFINER so this isn't strictly needed,
-- but let's also allow users to insert their own profile as a safety net)
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());
