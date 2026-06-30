CREATE TABLE public.dc_academy_listings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_name TEXT NOT NULL,
  org_type TEXT NOT NULL,
  description TEXT,
  website TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  country TEXT,
  region TEXT,
  logo_url TEXT,
  focus_areas TEXT[] DEFAULT '{}',
  programs JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_academy_listings TO authenticated;
GRANT SELECT ON public.dc_academy_listings TO anon;
GRANT ALL ON public.dc_academy_listings TO service_role;

ALTER TABLE public.dc_academy_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view academy listings"
  ON public.dc_academy_listings FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own academy listings"
  ON public.dc_academy_listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own academy listings"
  ON public.dc_academy_listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own academy listings"
  ON public.dc_academy_listings FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
  RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$
  LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_dc_academy_listings_updated_at
  BEFORE UPDATE ON public.dc_academy_listings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();