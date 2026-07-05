-- Fix previously ignored security findings with concrete access-control changes.

-- 1) SECURITY DEFINER functions: remove anonymous execution and keep only required app RPCs callable.
REVOKE EXECUTE ON FUNCTION public.get_academy_contacts() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_provider_contacts() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_expansion_spec_contacts() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.get_talent_directory() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_academy_contacts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_provider_contacts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_expansion_spec_contacts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_talent_directory() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) TO authenticated;

-- 2) Backend-only email tables: remove broad Data API grants from sensitive logs/tokens/suppression lists.
REVOKE ALL ON public.email_send_log FROM anon, authenticated;
REVOKE ALL ON public.email_unsubscribe_tokens FROM anon, authenticated;
REVOKE ALL ON public.suppressed_emails FROM anon, authenticated;
GRANT ALL ON public.email_send_log TO service_role;
GRANT ALL ON public.email_unsubscribe_tokens TO service_role;
GRANT ALL ON public.suppressed_emails TO service_role;

DROP POLICY IF EXISTS "Service role can read send log" ON public.email_send_log;
DROP POLICY IF EXISTS "Service role can insert send log" ON public.email_send_log;
DROP POLICY IF EXISTS "Service role can update send log" ON public.email_send_log;
DROP POLICY IF EXISTS "Service role manages send log" ON public.email_send_log;
CREATE POLICY "Service role manages send log"
ON public.email_send_log
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can read tokens" ON public.email_unsubscribe_tokens;
DROP POLICY IF EXISTS "Service role can insert tokens" ON public.email_unsubscribe_tokens;
DROP POLICY IF EXISTS "Service role can mark tokens as used" ON public.email_unsubscribe_tokens;
DROP POLICY IF EXISTS "Service role manages unsubscribe tokens" ON public.email_unsubscribe_tokens;
CREATE POLICY "Service role manages unsubscribe tokens"
ON public.email_unsubscribe_tokens
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can read suppressed emails" ON public.suppressed_emails;
DROP POLICY IF EXISTS "Service role can insert suppressed emails" ON public.suppressed_emails;
DROP POLICY IF EXISTS "Service role manages suppressed emails" ON public.suppressed_emails;
CREATE POLICY "Service role manages suppressed emails"
ON public.suppressed_emails
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 3) Profiles: remove org-wide email exposure and add explicit owner-only update/delete boundaries.
DROP POLICY IF EXISTS "Users can view profiles in their org" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own non-privileged profile fields" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete only their own profile" ON public.profiles;

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own non-privileged profile fields"
ON public.profiles
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (
  user_id = auth.uid()
  AND public.can_assign_profile_org(auth.uid(), organization_id)
);

CREATE POLICY "Users can delete only their own profile"
ON public.profiles
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
REVOKE UPDATE (id, user_id, email, created_at, updated_at, subscription_active) ON public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url, organization_id) ON public.profiles TO authenticated;

-- 4) Evidence metadata: allow org members to correct metadata on their own org's audit evidence.
DROP POLICY IF EXISTS "Members can update evidence metadata" ON public.evidence_files;
CREATE POLICY "Members can update evidence metadata"
ON public.evidence_files
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.audits a
    WHERE a.id = evidence_files.audit_id
      AND a.organization_id = public.get_user_org_id(auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.audits a
    WHERE a.id = evidence_files.audit_id
      AND a.organization_id = public.get_user_org_id(auth.uid())
  )
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.evidence_files TO authenticated;
GRANT ALL ON public.evidence_files TO service_role;

-- 5) Evidence storage bucket: add update access for files under the user's organization folder.
DROP POLICY IF EXISTS "Users can update evidence" ON storage.objects;
CREATE POLICY "Users can update evidence"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'evidence'
  AND (storage.foldername(name))[1] = (public.get_user_org_id(auth.uid()))::text
)
WITH CHECK (
  bucket_id = 'evidence'
  AND (storage.foldername(name))[1] = (public.get_user_org_id(auth.uid()))::text
);

-- 6) User roles: explicitly constrain admin role management to the admin's own organization.
DROP POLICY IF EXISTS "Admins can insert roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles in their org" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete roles in their org" ON public.user_roles;

CREATE POLICY "Admins can insert roles in their org"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1
    FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

CREATE POLICY "Admins can update roles in their org"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1
    FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1
    FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);

CREATE POLICY "Admins can delete roles in their org"
ON public.user_roles
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND EXISTS (
    SELECT 1
    FROM public.profiles me
    JOIN public.profiles target ON target.user_id = user_roles.user_id
    WHERE me.user_id = auth.uid()
      AND me.organization_id IS NOT NULL
      AND me.organization_id = target.organization_id
  )
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

-- 7) Public marketplace contact fields: column-level revoke on direct reads.
REVOKE SELECT (email, phone, address, contact_person) ON public.dc_providers FROM anon, authenticated;
REVOKE SELECT (contact_email, contact_phone) ON public.dc_academy_listings FROM anon, authenticated;
GRANT ALL ON public.dc_providers TO service_role;
GRANT ALL ON public.dc_academy_listings TO service_role;
GRANT SELECT (
  id, created_by, company_name, provider_type, continent, country, years_experience,
  project_count, total_project_value, capabilities, description, website, evidence_links,
  score, is_leader, created_at, updated_at, specialist_category, operational_capacity_mw,
  planned_capacity_mw, regions_served, established_year, company_size, ownership_type,
  verified, capability_tags, dc_experience, standards_familiarity, capacity_bands,
  delivery_modes, evidence_types, sectors_served, maturity_level, reach, availability,
  verification_badges, ownership_attributes, avg_rating, review_count, turnkey_qualified,
  tier_designers, turnkey_build_count, turnkey_evidence, contracted_by,
  contracted_project_count, turnkey_qualifications, turnkey_references,
  turnkey_reference_contacts, evidence_library_links, freight_types, logo_url
) ON public.dc_providers TO anon, authenticated;
GRANT SELECT (
  id, user_id, org_name, org_type, description, website, country, region, logo_url,
  focus_areas, programs, verified, created_at, updated_at
) ON public.dc_academy_listings TO anon, authenticated;
