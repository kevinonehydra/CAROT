
-- Invitations table: admin invites team members by email
CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  role public.app_role NOT NULL DEFAULT 'member',
  invited_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  UNIQUE (organization_id, email)
);

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- Admins can view invitations in their org
CREATE POLICY "Admins can view org invitations"
ON public.invitations FOR SELECT TO authenticated
USING (organization_id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'));

-- Admins can create invitations
CREATE POLICY "Admins can create invitations"
ON public.invitations FOR INSERT TO authenticated
WITH CHECK (organization_id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'));

-- Admins can delete invitations
CREATE POLICY "Admins can delete invitations"
ON public.invitations FOR DELETE TO authenticated
USING (organization_id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'));

-- Users can view their own invitations (by email match) for onboarding
CREATE POLICY "Users can view their own invitations"
ON public.invitations FOR SELECT TO authenticated
USING (lower(email) = lower(auth.email()));

-- Users can update their own invitation (to accept it)
CREATE POLICY "Users can accept their own invitation"
ON public.invitations FOR UPDATE TO authenticated
USING (lower(email) = lower(auth.email()) AND status = 'pending')
WITH CHECK (status = 'accepted');
