-- Security hardening and onboarding bootstrap fixes

-- 1) Track organization creator
ALTER TABLE public.organizations
ADD COLUMN IF NOT EXISTS created_by uuid;

ALTER TABLE public.organizations
ALTER COLUMN created_by SET DEFAULT auth.uid();

UPDATE public.organizations
SET created_by = (
  SELECT pr.user_id
  FROM public.profiles pr
  WHERE pr.organization_id = organizations.id
  ORDER BY pr.created_at ASC
  LIMIT 1
)
WHERE created_by IS NULL;

-- 2) Ensure role uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS user_roles_user_id_role_key
ON public.user_roles (user_id, role);

-- 3) Tighten UPDATE policies
DROP POLICY IF EXISTS "Members can update audits in their org" ON public.audits;
CREATE POLICY "Members can update audits in their org"
ON public.audits FOR UPDATE
USING (organization_id = public.get_user_org_id(auth.uid()))
WITH CHECK (organization_id = public.get_user_org_id(auth.uid()));

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can update their org" ON public.organizations;
CREATE POLICY "Admins can update their org"
ON public.organizations FOR UPDATE
USING (id = public.get_user_org_id(auth.uid()) AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (id = public.get_user_org_id(auth.uid()) AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- 4) Restrict org creation
DROP POLICY IF EXISTS "Authenticated users can create an org if they don't have one" ON public.organizations;
CREATE POLICY "Authenticated users can create an org if they don't have one"
ON public.organizations FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND created_by = auth.uid()
  AND NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = auth.uid() AND profiles.organization_id IS NOT NULL
  )
);

-- 5) Rebuild user_roles policies
DROP POLICY IF EXISTS "Admins can manage roles in org" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Admins can view roles in their org"
ON public.user_roles FOR SELECT
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

CREATE POLICY "Admins can insert roles in their org"
ON public.user_roles FOR INSERT
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

CREATE POLICY "Admins can update roles in their org"
ON public.user_roles FOR UPDATE
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

CREATE POLICY "Admins can delete roles in their org"
ON public.user_roles FOR DELETE
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

-- 6) Guard profile org assignment + auto-assign admin
CREATE OR REPLACE FUNCTION public.validate_profile_org_assignment()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF OLD.organization_id IS NOT NULL AND NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN
    RAISE EXCEPTION 'organization_id cannot be changed once set';
  END IF;
  IF OLD.organization_id IS NULL AND NEW.organization_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.organizations WHERE id = NEW.organization_id AND created_by = auth.uid()
    ) THEN
      RAISE EXCEPTION 'You can only link your profile to an organization you created';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.assign_admin_role_on_org_link()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF OLD.organization_id IS NULL AND NEW.organization_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.user_id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'validate_profile_org_assignment_trigger') THEN
    CREATE TRIGGER validate_profile_org_assignment_trigger
    BEFORE UPDATE OF organization_id ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.validate_profile_org_assignment();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'assign_admin_role_on_org_link_trigger') THEN
    CREATE TRIGGER assign_admin_role_on_org_link_trigger
    AFTER UPDATE OF organization_id ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.assign_admin_role_on_org_link();
  END IF;
END $$;

-- 7) Add missing updated_at triggers
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_organizations_updated_at') THEN
    CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_profiles_updated_at') THEN
    CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_audits_updated_at') THEN
    CREATE TRIGGER update_audits_updated_at
    BEFORE UPDATE ON public.audits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;