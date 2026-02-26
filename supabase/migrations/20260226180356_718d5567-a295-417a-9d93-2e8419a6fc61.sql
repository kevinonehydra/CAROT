
-- Roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'member', 'viewer');

-- Organizations table
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- User roles table (separate from profiles per security requirements)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- has_role security definer function
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Audits table (persistent, replaces in-memory store)
CREATE TABLE public.audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  project_number TEXT NOT NULL,
  dc_name TEXT NOT NULL,
  revision TEXT DEFAULT 'Rev 00',
  issue_date TIMESTAMPTZ DEFAULT now(),
  prepared_by TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','in-progress','completed','archived')),
  executive_summary JSONB DEFAULT '{}'::jsonb,
  document_control JSONB DEFAULT '{}'::jsonb,
  documents_provided JSONB DEFAULT '[]'::jsonb,
  sections JSONB DEFAULT '[]'::jsonb,
  conclusion JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.audits ENABLE ROW LEVEL SECURITY;

-- Audit team members (editable names)
CREATE TABLE public.audit_team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id UUID REFERENCES public.audits(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Auditor',
  email TEXT,
  is_lead BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_team_members ENABLE ROW LEVEL SECURITY;

-- Evidence / media files table
CREATE TABLE public.evidence_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_id UUID REFERENCES public.audits(id) ON DELETE CASCADE NOT NULL,
  section_id TEXT,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('photo','video','audio','document')),
  storage_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  caption TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.evidence_files ENABLE ROW LEVEL SECURITY;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.email
  );
  -- Default role
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'member');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_audits_updated_at BEFORE UPDATE ON public.audits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Helper: get user's org id
CREATE OR REPLACE FUNCTION public.get_user_org_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.profiles WHERE user_id = _user_id
$$;

-- RLS: Organizations
CREATE POLICY "Users can view their own org"
  ON public.organizations FOR SELECT
  USING (id = public.get_user_org_id(auth.uid()));

CREATE POLICY "Admins can update their org"
  ON public.organizations FOR UPDATE
  USING (id = public.get_user_org_id(auth.uid()) AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert orgs"
  ON public.organizations FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND organization_id IS NOT NULL));

-- RLS: Profiles
CREATE POLICY "Users can view profiles in their org"
  ON public.profiles FOR SELECT
  USING (
    user_id = auth.uid()
    OR organization_id = public.get_user_org_id(auth.uid())
  );

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (user_id = auth.uid());

-- RLS: User Roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins can manage roles in org"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS: Audits (org-scoped)
CREATE POLICY "Users can view audits in their org"
  ON public.audits FOR SELECT
  USING (organization_id = public.get_user_org_id(auth.uid()));

CREATE POLICY "Members can create audits"
  ON public.audits FOR INSERT
  WITH CHECK (organization_id = public.get_user_org_id(auth.uid()));

CREATE POLICY "Members can update audits in their org"
  ON public.audits FOR UPDATE
  USING (organization_id = public.get_user_org_id(auth.uid()));

CREATE POLICY "Admins can delete audits"
  ON public.audits FOR DELETE
  USING (organization_id = public.get_user_org_id(auth.uid()) AND public.has_role(auth.uid(), 'admin'));

-- RLS: Audit Team Members
CREATE POLICY "Users can view team members for their org audits"
  ON public.audit_team_members FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audits a WHERE a.id = audit_id AND a.organization_id = public.get_user_org_id(auth.uid())
  ));

CREATE POLICY "Members can manage team members"
  ON public.audit_team_members FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.audits a WHERE a.id = audit_id AND a.organization_id = public.get_user_org_id(auth.uid())
  ));

-- RLS: Evidence Files
CREATE POLICY "Users can view evidence for their org audits"
  ON public.evidence_files FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.audits a WHERE a.id = audit_id AND a.organization_id = public.get_user_org_id(auth.uid())
  ));

CREATE POLICY "Members can upload evidence"
  ON public.evidence_files FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.audits a WHERE a.id = audit_id AND a.organization_id = public.get_user_org_id(auth.uid())
  ));

CREATE POLICY "Members can delete evidence"
  ON public.evidence_files FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.audits a WHERE a.id = audit_id AND a.organization_id = public.get_user_org_id(auth.uid())
  ));

-- Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('evidence', 'evidence', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true);

-- Storage RLS: Evidence bucket (org-scoped via folder structure: org_id/audit_id/file)
CREATE POLICY "Users can view evidence in their org"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'evidence' AND (storage.foldername(name))[1] = public.get_user_org_id(auth.uid())::text);

CREATE POLICY "Users can upload evidence"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'evidence' AND (storage.foldername(name))[1] = public.get_user_org_id(auth.uid())::text);

CREATE POLICY "Users can delete evidence"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'evidence' AND (storage.foldername(name))[1] = public.get_user_org_id(auth.uid())::text);

-- Storage RLS: Logos bucket
CREATE POLICY "Anyone can view logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'logos');

CREATE POLICY "Admins can upload logos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'logos' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update logos"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'logos' AND public.has_role(auth.uid(), 'admin'));
