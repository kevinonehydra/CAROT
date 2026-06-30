-- Contracts & Milestones (Part 20)
CREATE TABLE public.dc_contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES public.dc_providers(id) ON DELETE SET NULL,
  provider_owner_id UUID,
  opportunity_id UUID REFERENCES public.dc_opportunities(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  scope TEXT,
  currency TEXT NOT NULL DEFAULT 'USD',
  total_value NUMERIC,
  status TEXT NOT NULL DEFAULT 'draft',
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.dc_contract_milestones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.dc_contracts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  amount NUMERIC,
  due_date DATE,
  sequence INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_contracts TO authenticated;
GRANT ALL ON public.dc_contracts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_contract_milestones TO authenticated;
GRANT ALL ON public.dc_contract_milestones TO service_role;

ALTER TABLE public.dc_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dc_contract_milestones ENABLE ROW LEVEL SECURITY;

-- Contracts: visible to the client or the provider owner
CREATE POLICY "Parties can view their contracts" ON public.dc_contracts
  FOR SELECT TO authenticated
  USING (auth.uid() = client_id OR auth.uid() = provider_owner_id);

CREATE POLICY "Clients can create contracts" ON public.dc_contracts
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Parties can update their contracts" ON public.dc_contracts
  FOR UPDATE TO authenticated
  USING (auth.uid() = client_id OR auth.uid() = provider_owner_id)
  WITH CHECK (auth.uid() = client_id OR auth.uid() = provider_owner_id);

CREATE POLICY "Clients can delete their contracts" ON public.dc_contracts
  FOR DELETE TO authenticated
  USING (auth.uid() = client_id);

-- Milestones: follow parent contract parties
CREATE POLICY "Parties can view milestones" ON public.dc_contract_milestones
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.dc_contracts c WHERE c.id = contract_id AND (c.client_id = auth.uid() OR c.provider_owner_id = auth.uid())));

CREATE POLICY "Parties can insert milestones" ON public.dc_contract_milestones
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.dc_contracts c WHERE c.id = contract_id AND (c.client_id = auth.uid() OR c.provider_owner_id = auth.uid())));

CREATE POLICY "Parties can update milestones" ON public.dc_contract_milestones
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.dc_contracts c WHERE c.id = contract_id AND (c.client_id = auth.uid() OR c.provider_owner_id = auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.dc_contracts c WHERE c.id = contract_id AND (c.client_id = auth.uid() OR c.provider_owner_id = auth.uid())));

CREATE POLICY "Parties can delete milestones" ON public.dc_contract_milestones
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.dc_contracts c WHERE c.id = contract_id AND (c.client_id = auth.uid() OR c.provider_owner_id = auth.uid())));

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_dc_contracts_updated_at BEFORE UPDATE ON public.dc_contracts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_dc_contract_milestones_updated_at BEFORE UPDATE ON public.dc_contract_milestones
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();