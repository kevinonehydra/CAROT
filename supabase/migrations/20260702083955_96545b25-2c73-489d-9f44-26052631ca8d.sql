
ALTER TABLE public.dc_talent
  ADD COLUMN IF NOT EXISTS discipline TEXT,
  ADD COLUMN IF NOT EXISTS competence_level TEXT,
  ADD COLUMN IF NOT EXISTS hourly_rate_usd NUMERIC,
  ADD COLUMN IF NOT EXISTS dc_experience_text TEXT,
  ADD COLUMN IF NOT EXISTS non_dc_experience_text TEXT,
  ADD COLUMN IF NOT EXISTS non_dc_sectors TEXT[] NOT NULL DEFAULT '{}';

-- Security-definer helper: is this user a turnkey data-center builder?
CREATE OR REPLACE FUNCTION public.is_turnkey_builder(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.dc_providers
    WHERE created_by = _user_id AND provider_type = 'turnkey'
  )
$$;

-- Replace the "everyone can see everything" policy with a strict one.
DROP POLICY IF EXISTS "Signed-in users can view all talent profiles" ON public.dc_talent;

CREATE POLICY "Owners and turnkey builders can view full talent profiles"
  ON public.dc_talent FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_turnkey_builder(auth.uid()));

-- Limited directory for everyone else: name + years of experience only.
-- Owned by postgres, so it bypasses the base-table RLS but exposes only safe columns.
DROP VIEW IF EXISTS public.dc_talent_directory;
CREATE VIEW public.dc_talent_directory AS
  SELECT id, full_name, years_experience
  FROM public.dc_talent;

GRANT SELECT ON public.dc_talent_directory TO authenticated;
