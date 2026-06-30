
-- Phase 1: turnkey qualification, specialist structuring, invite-only RFPs

-- 1. Provider qualification + specialist structure columns
ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS turnkey_qualified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS tier_designers jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS turnkey_build_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS turnkey_evidence text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS contracted_by text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS contracted_project_count integer NOT NULL DEFAULT 0;

-- 2. Operator allow-list of which turnkey builders may see an opportunity
CREATE TABLE IF NOT EXISTS public.dc_opportunity_recipients (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  opportunity_id uuid NOT NULL REFERENCES public.dc_opportunities(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (opportunity_id, provider_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_opportunity_recipients TO authenticated;
GRANT ALL ON public.dc_opportunity_recipients TO service_role;

ALTER TABLE public.dc_opportunity_recipients ENABLE ROW LEVEL SECURITY;

-- 3. Security-definer helper: can this user see this opportunity?
-- creator OR (their provider is a qualified turnkey builder AND on the allow-list)
CREATE OR REPLACE FUNCTION public.can_view_opportunity(_opp_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.dc_opportunities o
    WHERE o.id = _opp_id AND o.created_by = _user_id
  )
  OR EXISTS (
    SELECT 1
    FROM public.dc_opportunity_recipients r
    JOIN public.dc_providers p ON p.id = r.provider_id
    WHERE r.opportunity_id = _opp_id
      AND p.created_by = _user_id
      AND p.provider_type = 'turnkey'
      AND p.turnkey_qualified = true
  )
$$;

-- 4. Policies for the allow-list table
CREATE POLICY "Opportunity owner manages recipients"
  ON public.dc_opportunity_recipients FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.dc_opportunities o
    WHERE o.id = dc_opportunity_recipients.opportunity_id AND o.created_by = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.dc_opportunities o
    WHERE o.id = dc_opportunity_recipients.opportunity_id AND o.created_by = auth.uid()
  ));

CREATE POLICY "Invited turnkey builders can see their invitation"
  ON public.dc_opportunity_recipients FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.dc_providers p
    WHERE p.id = dc_opportunity_recipients.provider_id
      AND p.created_by = auth.uid()
  ));

-- 5. Replace opportunity visibility: invite-only
DROP POLICY IF EXISTS "Signed-in users can view open opportunities" ON public.dc_opportunities;
CREATE POLICY "Invited builders and owners can view opportunities"
  ON public.dc_opportunities FOR SELECT
  USING (public.can_view_opportunity(id, auth.uid()));

-- 6. Responses: only invited qualified turnkey builders (or owner) may read/create
DROP POLICY IF EXISTS "Responders and opportunity owners can view responses" ON public.dc_opportunity_responses;
CREATE POLICY "Owner and invited builders view responses"
  ON public.dc_opportunity_responses FOR SELECT
  USING (created_by = auth.uid() OR public.can_view_opportunity(opportunity_id, auth.uid()));

DROP POLICY IF EXISTS "Providers can create responses" ON public.dc_opportunity_responses;
CREATE POLICY "Invited turnkey builders can respond"
  ON public.dc_opportunity_responses FOR INSERT
  WITH CHECK (
    created_by = auth.uid()
    AND public.can_view_opportunity(opportunity_id, auth.uid())
  );
