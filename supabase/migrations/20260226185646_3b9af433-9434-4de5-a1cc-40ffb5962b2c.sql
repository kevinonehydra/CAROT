
-- Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Authenticated users can create an org if they don't have one" ON public.organizations;
DROP POLICY IF EXISTS "Users can view their own org" ON public.organizations;
DROP POLICY IF EXISTS "Admins can update their org" ON public.organizations;

CREATE POLICY "Authenticated users can create an org if they don't have one"
ON public.organizations FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND created_by = auth.uid()
  AND NOT EXISTS (
    SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.organization_id IS NOT NULL
  )
);

CREATE POLICY "Users can view their own org"
ON public.organizations FOR SELECT TO authenticated
USING (id = get_user_org_id(auth.uid()));

CREATE POLICY "Admins can update their org"
ON public.organizations FOR UPDATE TO authenticated
USING (id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'))
WITH CHECK (id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'));

-- Fix the same issue on all other tables
DROP POLICY IF EXISTS "Users can view audits in their org" ON public.audits;
DROP POLICY IF EXISTS "Members can create audits" ON public.audits;
DROP POLICY IF EXISTS "Members can update audits in their org" ON public.audits;
DROP POLICY IF EXISTS "Admins can delete audits" ON public.audits;

CREATE POLICY "Users can view audits in their org"
ON public.audits FOR SELECT TO authenticated
USING (organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Members can create audits"
ON public.audits FOR INSERT TO authenticated
WITH CHECK (organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Members can update audits in their org"
ON public.audits FOR UPDATE TO authenticated
USING (organization_id = get_user_org_id(auth.uid()))
WITH CHECK (organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Admins can delete audits"
ON public.audits FOR DELETE TO authenticated
USING (organization_id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'));

-- Fix profiles
DROP POLICY IF EXISTS "Users can view profiles in their org" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can view profiles in their org"
ON public.profiles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Fix evidence_files
DROP POLICY IF EXISTS "Users can view evidence for their org audits" ON public.evidence_files;
DROP POLICY IF EXISTS "Members can upload evidence" ON public.evidence_files;
DROP POLICY IF EXISTS "Members can delete evidence" ON public.evidence_files;

CREATE POLICY "Users can view evidence for their org audits"
ON public.evidence_files FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM audits a WHERE a.id = evidence_files.audit_id AND a.organization_id = get_user_org_id(auth.uid())));

CREATE POLICY "Members can upload evidence"
ON public.evidence_files FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM audits a WHERE a.id = evidence_files.audit_id AND a.organization_id = get_user_org_id(auth.uid())));

CREATE POLICY "Members can delete evidence"
ON public.evidence_files FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM audits a WHERE a.id = evidence_files.audit_id AND a.organization_id = get_user_org_id(auth.uid())));

-- Fix audit_team_members
DROP POLICY IF EXISTS "Users can view team members for their org audits" ON public.audit_team_members;
DROP POLICY IF EXISTS "Members can manage team members" ON public.audit_team_members;

CREATE POLICY "Users can view team members for their org audits"
ON public.audit_team_members FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM audits a WHERE a.id = audit_team_members.audit_id AND a.organization_id = get_user_org_id(auth.uid())));

CREATE POLICY "Members can manage team members"
ON public.audit_team_members FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM audits a WHERE a.id = audit_team_members.audit_id AND a.organization_id = get_user_org_id(auth.uid())));

-- Fix user_roles
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can insert roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete roles in their org" ON public.user_roles;

CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can view roles in their org"
ON public.user_roles FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin') AND EXISTS (
  SELECT 1 FROM profiles me JOIN profiles target ON target.user_id = user_roles.user_id
  WHERE me.user_id = auth.uid() AND me.organization_id IS NOT NULL AND me.organization_id = target.organization_id
));

CREATE POLICY "Admins can insert roles in their org"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin') AND EXISTS (
  SELECT 1 FROM profiles me JOIN profiles target ON target.user_id = user_roles.user_id
  WHERE me.user_id = auth.uid() AND me.organization_id IS NOT NULL AND me.organization_id = target.organization_id
));

CREATE POLICY "Admins can update roles in their org"
ON public.user_roles FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin') AND EXISTS (
  SELECT 1 FROM profiles me JOIN profiles target ON target.user_id = user_roles.user_id
  WHERE me.user_id = auth.uid() AND me.organization_id IS NOT NULL AND me.organization_id = target.organization_id
));

CREATE POLICY "Admins can delete roles in their org"
ON public.user_roles FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin') AND EXISTS (
  SELECT 1 FROM profiles me JOIN profiles target ON target.user_id = user_roles.user_id
  WHERE me.user_id = auth.uid() AND me.organization_id IS NOT NULL AND me.organization_id = target.organization_id
));
