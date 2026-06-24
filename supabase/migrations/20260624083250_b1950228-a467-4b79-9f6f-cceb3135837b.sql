-- Enums
CREATE TYPE public.dc_provider_type AS ENUM ('turnkey', 'specialist');

-- Providers table
CREATE TABLE public.dc_providers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  provider_type public.dc_provider_type NOT NULL,
  continent text NOT NULL,
  country text,
  years_experience integer NOT NULL DEFAULT 0,
  project_count integer NOT NULL DEFAULT 0,
  total_project_value numeric NOT NULL DEFAULT 0,
  capabilities text[] NOT NULL DEFAULT '{}',
  description text,
  website text,
  evidence_links text[] NOT NULL DEFAULT '{}',
  score integer NOT NULL DEFAULT 0,
  is_leader boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_providers TO authenticated;
GRANT ALL ON public.dc_providers TO service_role;

ALTER TABLE public.dc_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can view providers"
  ON public.dc_providers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create their own provider listing"
  ON public.dc_providers FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update their own provider listing"
  ON public.dc_providers FOR UPDATE TO authenticated USING (auth.uid() = created_by) WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can delete their own provider listing"
  ON public.dc_providers FOR DELETE TO authenticated USING (auth.uid() = created_by);

-- Planner leads table
CREATE TABLE public.dc_planner_leads (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name text,
  continent text,
  country text,
  kw_per_rack numeric,
  rack_count integer,
  total_it_load_kw numeric,
  cooling_type text,
  build_type text,
  est_capex_min numeric,
  est_capex_max numeric,
  readiness_score integer,
  missing_items text[] NOT NULL DEFAULT '{}',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_planner_leads TO authenticated;
GRANT ALL ON public.dc_planner_leads TO service_role;

ALTER TABLE public.dc_planner_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own leads"
  ON public.dc_planner_leads FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own leads"
  ON public.dc_planner_leads FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own leads"
  ON public.dc_planner_leads FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own leads"
  ON public.dc_planner_leads FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Scoring function (profile-depth based)
CREATE OR REPLACE FUNCTION public.compute_dc_provider_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  s integer := 0;
BEGIN
  -- Experience: up to 30 pts (capped at 30 years)
  s := s + LEAST(NEW.years_experience, 30);
  -- Project count: up to 25 pts (1 pt each, capped)
  s := s + LEAST(NEW.project_count, 25);
  -- Total project value: up to 25 pts (5 pts per $50M, capped)
  s := s + LEAST(floor(NEW.total_project_value / 50000000.0) * 5, 25)::integer;
  -- Capabilities breadth: up to 10 pts (1 pt each)
  s := s + LEAST(array_length(NEW.capabilities, 1), 10);
  -- Evidence links: up to 5 pts
  s := s + LEAST(array_length(NEW.evidence_links, 1), 5);
  -- Description depth: up to 5 pts
  IF NEW.description IS NOT NULL THEN
    s := s + LEAST(floor(length(NEW.description) / 120.0), 5)::integer;
  END IF;
  NEW.score := s;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_dc_provider_score
  BEFORE INSERT OR UPDATE ON public.dc_providers
  FOR EACH ROW EXECUTE FUNCTION public.compute_dc_provider_score();

CREATE TRIGGER update_dc_providers_updated_at
  BEFORE UPDATE ON public.dc_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dc_planner_leads_updated_at
  BEFORE UPDATE ON public.dc_planner_leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_dc_providers_continent ON public.dc_providers(continent);
CREATE INDEX idx_dc_providers_type ON public.dc_providers(provider_type);
CREATE INDEX idx_dc_providers_score ON public.dc_providers(score DESC);