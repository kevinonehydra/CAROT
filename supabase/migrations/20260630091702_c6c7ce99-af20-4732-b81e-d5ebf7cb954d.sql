-- Roles system (separate table, security-definer check)
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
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

-- Verification requests
CREATE TABLE public.dc_verification_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id uuid NOT NULL REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge text NOT NULL,
  evidence_note text,
  evidence_url text,
  status text NOT NULL DEFAULT 'pending',
  reviewer_note text,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dc_verification_status_chk CHECK (status IN ('pending','approved','rejected'))
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_verification_requests TO authenticated;
GRANT ALL ON public.dc_verification_requests TO service_role;

ALTER TABLE public.dc_verification_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can view verification requests"
  ON public.dc_verification_requests FOR SELECT TO authenticated USING (true);

CREATE POLICY "Provider owners can request verification"
  ON public.dc_verification_requests FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = created_by
    AND EXISTS (SELECT 1 FROM public.dc_providers p WHERE p.id = provider_id AND p.created_by = auth.uid())
  );

CREATE POLICY "Owners cancel own pending, admins manage all"
  ON public.dc_verification_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR (auth.uid() = created_by AND status = 'pending'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR (auth.uid() = created_by AND status = 'pending'));

CREATE POLICY "Owners or admins delete requests"
  ON public.dc_verification_requests FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = created_by);

-- Apply approved badge to the provider profile
CREATE OR REPLACE FUNCTION public.apply_verification_badge()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND COALESCE(OLD.status,'') <> 'approved' THEN
    NEW.reviewed_at = now();
    NEW.reviewed_by = auth.uid();
    UPDATE public.dc_providers
      SET verification_badges = (
            SELECT ARRAY(SELECT DISTINCT unnest(array_append(COALESCE(verification_badges, '{}'), NEW.badge)))
          ),
          verified = true,
          updated_at = now()
      WHERE id = NEW.provider_id;
  ELSIF NEW.status = 'rejected' AND COALESCE(OLD.status,'') <> 'rejected' THEN
    NEW.reviewed_at = now();
    NEW.reviewed_by = auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_apply_verification_badge
  BEFORE UPDATE ON public.dc_verification_requests
  FOR EACH ROW EXECUTE FUNCTION public.apply_verification_badge();

CREATE TRIGGER update_dc_verification_requests_updated_at
  BEFORE UPDATE ON public.dc_verification_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_dc_verification_provider ON public.dc_verification_requests (provider_id);
CREATE INDEX idx_dc_verification_status ON public.dc_verification_requests (status);