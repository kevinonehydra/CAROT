
-- Revert providers to public-readable policy + invoker view, protect columns instead
DROP POLICY IF EXISTS "Owners and admins can read their provider listing" ON public.dc_providers;
CREATE POLICY "Provider listings are publicly discoverable"
  ON public.dc_providers FOR SELECT USING (true);
ALTER VIEW public.dc_providers_public SET (security_invoker = true);

REVOKE SELECT (email, phone, address) ON public.dc_providers FROM anon;
REVOKE SELECT (email, phone, address) ON public.dc_providers FROM authenticated;

-- Revert academy to public-readable policy, drop definer view, protect columns
DROP VIEW IF EXISTS public.dc_academy_listings_public;
DROP POLICY IF EXISTS "Owners and admins can read their academy listing" ON public.dc_academy_listings;
CREATE POLICY "Anyone can view academy listings"
  ON public.dc_academy_listings FOR SELECT USING (true);

REVOKE SELECT (contact_email, contact_phone) ON public.dc_academy_listings FROM anon;
REVOKE SELECT (contact_email, contact_phone) ON public.dc_academy_listings FROM authenticated;
