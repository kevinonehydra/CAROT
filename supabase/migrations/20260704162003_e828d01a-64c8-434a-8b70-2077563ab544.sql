-- =========================================================
-- 1. dc_provider_reviews: hide reviewer_id (account id) from anonymous users
-- =========================================================
DROP POLICY IF EXISTS "Public can view provider reviews" ON public.dc_provider_reviews;

REVOKE SELECT ON public.dc_provider_reviews FROM anon;
GRANT SELECT (
  id, provider_id, reviewer_name, rating, quality_rating,
  communication_rating, timeliness_rating, title, comment,
  opportunity_id, evidence_link, created_at, updated_at
) ON public.dc_provider_reviews TO anon;

-- =========================================================
-- 2. dc_shipments: scope read access to owner, bidders and shipping agents
-- =========================================================
DROP POLICY IF EXISTS "Owners and providers can view shipments" ON public.dc_shipments;

CREATE POLICY "Relevant parties can view shipments"
ON public.dc_shipments
FOR SELECT
TO authenticated
USING (
  auth.uid() = created_by
  OR EXISTS (
    SELECT 1 FROM public.dc_shipping_bids b
    WHERE b.shipment_id = dc_shipments.id AND b.created_by = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.dc_providers p
    WHERE p.created_by = auth.uid() AND p.provider_type = 'shipping'
  )
);

-- =========================================================
-- 3. dc_expansion_specs: mask contact + budget from non-owners
-- =========================================================
REVOKE SELECT ON public.dc_expansion_specs FROM anon, authenticated;
GRANT SELECT (
  id, created_by, operator_company, continent, country, title, description,
  scope_items, is_full_mep, timeline, document_path, document_name,
  created_at, updated_at
) ON public.dc_expansion_specs TO authenticated;

CREATE OR REPLACE FUNCTION public.get_expansion_spec_contacts()
RETURNS TABLE(id uuid, contact_email text, contact_phone text, budget_usd numeric)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id, s.contact_email, s.contact_phone, s.budget_usd
  FROM public.dc_expansion_specs s
  WHERE s.created_by = auth.uid();
$$;

REVOKE EXECUTE ON FUNCTION public.get_expansion_spec_contacts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_expansion_spec_contacts() TO authenticated;
GRANT ALL ON FUNCTION public.get_expansion_spec_contacts() TO service_role;