CREATE TABLE public.dc_expansion_specs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by UUID NOT NULL,
  operator_company TEXT NOT NULL,
  continent TEXT,
  country TEXT,
  title TEXT NOT NULL,
  description TEXT,
  scope_items TEXT[] NOT NULL DEFAULT '{}',
  is_full_mep BOOLEAN NOT NULL DEFAULT false,
  budget_usd NUMERIC,
  timeline TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_expansion_specs TO authenticated;
GRANT ALL ON public.dc_expansion_specs TO service_role;

ALTER TABLE public.dc_expansion_specs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_view_expansion_spec(_spec_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.dc_expansion_specs s
    WHERE s.id = _spec_id AND (
      s.created_by = _user_id
      OR (s.is_full_mep AND EXISTS (
        SELECT 1 FROM public.dc_providers p
        WHERE p.created_by = _user_id AND p.provider_type = 'turnkey'
      ))
      OR (NOT s.is_full_mep AND EXISTS (
        SELECT 1 FROM public.dc_providers p
        WHERE p.created_by = _user_id AND p.capabilities && s.scope_items
      ))
    )
  )
$$;

CREATE POLICY "View specs by scope and type"
  ON public.dc_expansion_specs FOR SELECT
  TO authenticated
  USING (public.can_view_expansion_spec(id, auth.uid()));

CREATE POLICY "Operators create their own specs"
  ON public.dc_expansion_specs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Operators update their own specs"
  ON public.dc_expansion_specs FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Operators delete their own specs"
  ON public.dc_expansion_specs FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE TRIGGER update_dc_expansion_specs_updated_at
  BEFORE UPDATE ON public.dc_expansion_specs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();