CREATE TABLE public.dc_opportunities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  opportunity_type TEXT NOT NULL DEFAULT 'new_build',
  request_type TEXT NOT NULL DEFAULT 'rfc',
  continent TEXT,
  country TEXT,
  capacity_band TEXT,
  disciplines TEXT[] NOT NULL DEFAULT '{}',
  standards TEXT[] NOT NULL DEFAULT '{}',
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_opportunities TO authenticated;
GRANT ALL ON public.dc_opportunities TO service_role;

ALTER TABLE public.dc_opportunities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can view open opportunities"
  ON public.dc_opportunities FOR SELECT TO authenticated
  USING (status = 'open' OR created_by = auth.uid());

CREATE POLICY "Owners can create opportunities"
  ON public.dc_opportunities FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Owners can update their opportunities"
  ON public.dc_opportunities FOR UPDATE TO authenticated
  USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

CREATE POLICY "Owners can delete their opportunities"
  ON public.dc_opportunities FOR DELETE TO authenticated
  USING (created_by = auth.uid());

CREATE TRIGGER update_dc_opportunities_updated_at
  BEFORE UPDATE ON public.dc_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.dc_opportunity_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  opportunity_id UUID NOT NULL REFERENCES public.dc_opportunities ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  provider_id UUID REFERENCES public.dc_providers ON DELETE SET NULL,
  capability_statement TEXT NOT NULL,
  region_served TEXT,
  availability TEXT,
  references_text TEXT,
  requested_meeting BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_opportunity_responses TO authenticated;
GRANT ALL ON public.dc_opportunity_responses TO service_role;

ALTER TABLE public.dc_opportunity_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Responders and opportunity owners can view responses"
  ON public.dc_opportunity_responses FOR SELECT TO authenticated
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.dc_opportunities o
      WHERE o.id = opportunity_id AND o.created_by = auth.uid()
    )
  );

CREATE POLICY "Providers can create responses"
  ON public.dc_opportunity_responses FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Responders can update their responses"
  ON public.dc_opportunity_responses FOR UPDATE TO authenticated
  USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

CREATE POLICY "Responders can delete their responses"
  ON public.dc_opportunity_responses FOR DELETE TO authenticated
  USING (created_by = auth.uid());

CREATE TRIGGER update_dc_opportunity_responses_updated_at
  BEFORE UPDATE ON public.dc_opportunity_responses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();