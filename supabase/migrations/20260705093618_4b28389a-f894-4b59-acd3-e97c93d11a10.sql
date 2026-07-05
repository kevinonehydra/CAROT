-- Academy directory: separate public non-sensitive browsing data from contact-bearing listing rows.
CREATE TABLE IF NOT EXISTS public.dc_academy_listing_directory (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  org_name text NOT NULL,
  org_type text NOT NULL,
  description text,
  website text,
  country text,
  region text,
  logo_url text,
  focus_areas text[] DEFAULT '{}'::text[],
  programs jsonb NOT NULL DEFAULT '[]'::jsonb,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL
);
GRANT SELECT ON public.dc_academy_listing_directory TO anon, authenticated;
GRANT ALL ON public.dc_academy_listing_directory TO service_role;
ALTER TABLE public.dc_academy_listing_directory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view academy listing directory" ON public.dc_academy_listing_directory;
CREATE POLICY "Anyone can view academy listing directory"
ON public.dc_academy_listing_directory
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.dc_academy_listing_directory (
  id, user_id, org_name, org_type, description, website, country, region, logo_url,
  focus_areas, programs, verified, created_at, updated_at
)
SELECT
  id, user_id, org_name, org_type, description, website, country, region, logo_url,
  focus_areas, programs, verified, created_at, updated_at
FROM public.dc_academy_listings
ON CONFLICT (id) DO UPDATE SET
  user_id = EXCLUDED.user_id,
  org_name = EXCLUDED.org_name,
  org_type = EXCLUDED.org_type,
  description = EXCLUDED.description,
  website = EXCLUDED.website,
  country = EXCLUDED.country,
  region = EXCLUDED.region,
  logo_url = EXCLUDED.logo_url,
  focus_areas = EXCLUDED.focus_areas,
  programs = EXCLUDED.programs,
  verified = EXCLUDED.verified,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at;

CREATE OR REPLACE FUNCTION public.sync_dc_academy_listing_directory()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.dc_academy_listing_directory WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  INSERT INTO public.dc_academy_listing_directory (
    id, user_id, org_name, org_type, description, website, country, region, logo_url,
    focus_areas, programs, verified, created_at, updated_at
  ) VALUES (
    NEW.id, NEW.user_id, NEW.org_name, NEW.org_type, NEW.description, NEW.website,
    NEW.country, NEW.region, NEW.logo_url, NEW.focus_areas, NEW.programs,
    NEW.verified, NEW.created_at, NEW.updated_at
  )
  ON CONFLICT (id) DO UPDATE SET
    user_id = EXCLUDED.user_id,
    org_name = EXCLUDED.org_name,
    org_type = EXCLUDED.org_type,
    description = EXCLUDED.description,
    website = EXCLUDED.website,
    country = EXCLUDED.country,
    region = EXCLUDED.region,
    logo_url = EXCLUDED.logo_url,
    focus_areas = EXCLUDED.focus_areas,
    programs = EXCLUDED.programs,
    verified = EXCLUDED.verified,
    created_at = EXCLUDED.created_at,
    updated_at = EXCLUDED.updated_at;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.sync_dc_academy_listing_directory() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_dc_academy_listing_directory() TO service_role;

DROP TRIGGER IF EXISTS sync_dc_academy_listing_directory_trigger ON public.dc_academy_listings;
CREATE TRIGGER sync_dc_academy_listing_directory_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.dc_academy_listings
FOR EACH ROW EXECUTE FUNCTION public.sync_dc_academy_listing_directory();

DROP POLICY IF EXISTS "Signed-in users can view academy listing directory" ON public.dc_academy_listings;
DROP POLICY IF EXISTS "Users can view their own academy listing contacts" ON public.dc_academy_listings;
CREATE POLICY "Users can view their own academy listing contacts"
ON public.dc_academy_listings
FOR SELECT
TO authenticated
USING (user_id = auth.uid());
REVOKE SELECT ON public.dc_academy_listings FROM anon, authenticated;
GRANT SELECT ON public.dc_academy_listings TO authenticated;
REVOKE SELECT (contact_email, contact_phone) ON public.dc_academy_listings FROM anon;
GRANT INSERT, UPDATE, DELETE ON public.dc_academy_listings TO authenticated;
GRANT ALL ON public.dc_academy_listings TO service_role;

-- Talent: remove broad turnkey full-row read; owners keep full profile access, directory stays column-limited.
DROP POLICY IF EXISTS "Owners and turnkey builders can view full talent profiles" ON public.dc_talent;
DROP POLICY IF EXISTS "Users can view their own full talent profile" ON public.dc_talent;
CREATE POLICY "Users can view their own full talent profile"
ON public.dc_talent
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
REVOKE SELECT ON public.dc_talent FROM anon, authenticated;
GRANT SELECT (id, full_name, years_experience) ON public.dc_talent TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_talent TO authenticated;
GRANT ALL ON public.dc_talent TO service_role;

-- Expansion specs: keep matched rows visible, but revoke contact/budget columns from direct client reads.
REVOKE SELECT (contact_email, contact_phone, budget_usd) ON public.dc_expansion_specs FROM anon, authenticated;
GRANT SELECT (
  id, created_by, operator_company, continent, country, title, description, scope_items,
  is_full_mep, timeline, document_path, document_name, created_at, updated_at
) ON public.dc_expansion_specs TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_expansion_specs TO authenticated;
GRANT ALL ON public.dc_expansion_specs TO service_role;
