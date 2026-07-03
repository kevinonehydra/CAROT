-- =========================================================
-- 1) PROVIDERS: public discovery, contact restricted by column
-- =========================================================
DROP VIEW IF EXISTS public.dc_providers_public;

DROP POLICY IF EXISTS "Owners and turnkey builders view full provider rows" ON public.dc_providers;
CREATE POLICY "Provider listings are publicly discoverable"
ON public.dc_providers FOR SELECT
USING (true);

-- Remove blanket column SELECT and re-grant only non-contact columns
REVOKE SELECT ON public.dc_providers FROM anon, authenticated;
GRANT SELECT (
  id, created_by, company_name, provider_type, continent, country, years_experience,
  project_count, total_project_value, capabilities, description, website, evidence_links,
  score, is_leader, created_at, updated_at, specialist_category, operational_capacity_mw,
  planned_capacity_mw, regions_served, established_year, company_size, ownership_type,
  contact_person, verified, capability_tags, dc_experience, standards_familiarity,
  capacity_bands, delivery_modes, evidence_types, sectors_served, maturity_level, reach,
  availability, verification_badges, ownership_attributes, avg_rating, review_count,
  turnkey_qualified, tier_designers, turnkey_build_count, turnkey_evidence, contracted_by,
  contracted_project_count, turnkey_qualifications, turnkey_references,
  turnkey_reference_contacts, evidence_library_links, freight_types, logo_url
) ON public.dc_providers TO anon, authenticated;

-- Invoker-safe discovery view (no contact columns) so clients can select('*')
CREATE VIEW public.dc_providers_public
WITH (security_invoker = true) AS
SELECT
  id, created_by, company_name, provider_type, continent, country, years_experience,
  project_count, total_project_value, capabilities, description, website, evidence_links,
  score, is_leader, created_at, updated_at, specialist_category, operational_capacity_mw,
  planned_capacity_mw, regions_served, established_year, company_size, ownership_type,
  contact_person, verified, capability_tags, dc_experience, standards_familiarity,
  capacity_bands, delivery_modes, evidence_types, sectors_served, maturity_level, reach,
  availability, verification_badges, ownership_attributes, avg_rating, review_count,
  turnkey_qualified, tier_designers, turnkey_build_count, turnkey_evidence, contracted_by,
  contracted_project_count, turnkey_qualifications, turnkey_references,
  turnkey_reference_contacts, evidence_library_links, freight_types, logo_url
FROM public.dc_providers;
GRANT SELECT ON public.dc_providers_public TO anon, authenticated;

-- Contact accessor: only owner or turnkey builders get contact details
CREATE OR REPLACE FUNCTION public.get_provider_contacts()
RETURNS TABLE(id uuid, email text, phone text, address text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.email, p.phone, p.address
  FROM public.dc_providers p
  WHERE p.created_by = auth.uid()
     OR public.is_turnkey_builder(auth.uid());
$$;
REVOKE EXECUTE ON FUNCTION public.get_provider_contacts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_provider_contacts() TO authenticated;

-- =========================================================
-- 2) ACADEMY: hide contact email/phone from anonymous users
-- =========================================================
REVOKE SELECT ON public.dc_academy_listings FROM anon;
GRANT SELECT (
  id, user_id, programs, verified, created_at, updated_at, country, region, logo_url,
  focus_areas, org_name, org_type, description, website
) ON public.dc_academy_listings TO anon;
-- authenticated retains full SELECT (incl. contact_email, contact_phone)

-- =========================================================
-- 3) TALENT: replace security-definer directory view with a function
-- =========================================================
DROP VIEW IF EXISTS public.dc_talent_directory;
CREATE OR REPLACE FUNCTION public.get_talent_directory()
RETURNS TABLE(id uuid, full_name text, years_experience integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.id, t.full_name, t.years_experience
  FROM public.dc_talent t
$$;
REVOKE EXECUTE ON FUNCTION public.get_talent_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_talent_directory() TO anon, authenticated;

-- =========================================================
-- 4) NOTIFICATIONS: block open inserts; use validated routine
-- =========================================================
DROP POLICY IF EXISTS "Authenticated can create notifications" ON public.dc_notifications;

CREATE OR REPLACE FUNCTION public.create_notification(
  _user_id uuid,
  _type text,
  _title text,
  _message text DEFAULT NULL,
  _link text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Target user is required';
  END IF;
  IF _title IS NULL OR length(btrim(_title)) = 0 THEN
    RAISE EXCEPTION 'Title is required';
  END IF;
  INSERT INTO public.dc_notifications (user_id, type, title, message, link)
  VALUES (
    _user_id,
    COALESCE(NULLIF(btrim(_type), ''), 'general'),
    left(btrim(_title), 200),
    NULLIF(left(COALESCE(_message, ''), 2000), ''),
    NULLIF(left(COALESCE(_link, ''), 500), '')
  )
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) TO authenticated;

-- =========================================================
-- 5) SHIPMENTS: restrict reads to owner + registered providers (bidders)
-- =========================================================
DROP POLICY IF EXISTS "Authenticated can view shipments" ON public.dc_shipments;
CREATE POLICY "Owners and providers can view shipments"
ON public.dc_shipments FOR SELECT
TO authenticated
USING (
  auth.uid() = created_by
  OR EXISTS (SELECT 1 FROM public.dc_providers p WHERE p.created_by = auth.uid())
);

-- =========================================================
-- 6) VERIFICATION REQUESTS: restrict reads to requester + admins
-- =========================================================
DROP POLICY IF EXISTS "Signed-in users can view verification requests" ON public.dc_verification_requests;
CREATE POLICY "Owners and admins view verification requests"
ON public.dc_verification_requests FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
  OR auth.uid() = created_by
);