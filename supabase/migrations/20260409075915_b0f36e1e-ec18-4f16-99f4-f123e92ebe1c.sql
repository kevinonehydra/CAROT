
CREATE TABLE public.custom_sections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id UUID NOT NULL,
  title TEXT NOT NULL,
  subsection_types TEXT[] NOT NULL DEFAULT ARRAY['observations', 'risk-assessment', 'short-term', 'long-term', 'summary'],
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.custom_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view custom sections in their org"
ON public.custom_sections FOR SELECT TO authenticated
USING (organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Users can create custom sections for their org"
ON public.custom_sections FOR INSERT TO authenticated
WITH CHECK (organization_id = get_user_org_id(auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Users can update custom sections in their org"
ON public.custom_sections FOR UPDATE TO authenticated
USING (organization_id = get_user_org_id(auth.uid()));

CREATE POLICY "Admins can delete custom sections"
ON public.custom_sections FOR DELETE TO authenticated
USING (organization_id = get_user_org_id(auth.uid()) AND has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_custom_sections_updated_at
BEFORE UPDATE ON public.custom_sections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
