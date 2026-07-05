
-- 1. Lock down dc_providers base table (public browsing goes through masked view)
DROP POLICY IF EXISTS "Provider listings are publicly discoverable" ON public.dc_providers;
CREATE POLICY "Owners and admins can read their provider listing"
  ON public.dc_providers FOR SELECT TO authenticated
  USING (auth.uid() = created_by OR public.has_role(auth.uid(), 'admin'));

-- Public masked view must bypass RLS to serve anonymous browsers
ALTER VIEW public.dc_providers_public SET (security_invoker = false);
GRANT SELECT ON public.dc_providers_public TO anon, authenticated;

-- 2. Academy listings: masked public view + locked base table
DROP POLICY IF EXISTS "Anyone can view academy listings" ON public.dc_academy_listings;
CREATE POLICY "Owners and admins can read their academy listing"
  ON public.dc_academy_listings FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE VIEW public.dc_academy_listings_public
WITH (security_invoker = false) AS
  SELECT id, user_id, org_name, org_type, description, website,
         country, region, focus_areas, programs, logo_url, verified,
         created_at, updated_at
  FROM public.dc_academy_listings;

GRANT SELECT ON public.dc_academy_listings_public TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_academy_contacts()
 RETURNS TABLE(id uuid, contact_email text, contact_phone text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.id, a.contact_email, a.contact_phone
  FROM public.dc_academy_listings a
  WHERE a.user_id = auth.uid();
$function$;

REVOKE EXECUTE ON FUNCTION public.get_academy_contacts() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_academy_contacts() TO authenticated;

-- 3. Notification anti-spam: require a legitimate relationship with the recipient
CREATE OR REPLACE FUNCTION public.create_notification(_user_id uuid, _type text, _title text, _message text DEFAULT NULL::text, _link text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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

  -- Authorization: callers may only notify themselves or users they have a
  -- verified relationship with (opportunity invite/response, or a review).
  IF _user_id <> auth.uid() THEN
    IF NOT (
      EXISTS (
        SELECT 1 FROM public.dc_opportunities o
        JOIN public.dc_opportunity_recipients r ON r.opportunity_id = o.id
        JOIN public.dc_providers p ON p.id = r.provider_id
        WHERE o.created_by = auth.uid() AND p.created_by = _user_id
      )
      OR EXISTS (
        SELECT 1 FROM public.dc_opportunity_responses resp
        JOIN public.dc_opportunities o ON o.id = resp.opportunity_id
        WHERE resp.created_by = auth.uid() AND o.created_by = _user_id
      )
      OR EXISTS (
        SELECT 1 FROM public.dc_provider_reviews rev
        JOIN public.dc_providers p ON p.id = rev.provider_id
        WHERE rev.reviewer_id = auth.uid() AND p.created_by = _user_id
      )
    ) THEN
      RAISE EXCEPTION 'Not authorized to notify this user';
    END IF;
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
$function$;
