CREATE TABLE public.dc_talent (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  continent TEXT NOT NULL,
  country TEXT,
  experience_level TEXT,
  years_experience INTEGER DEFAULT 0,
  skills TEXT[] NOT NULL DEFAULT '{}',
  certifications TEXT[] NOT NULL DEFAULT '{}',
  standards TEXT[] NOT NULL DEFAULT '{}',
  dc_experience TEXT[] NOT NULL DEFAULT '{}',
  availability TEXT,
  willing_to_relocate BOOLEAN NOT NULL DEFAULT false,
  remote_advisory BOOLEAN NOT NULL DEFAULT false,
  references_text TEXT,
  summary TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,
  score INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_talent TO authenticated;
GRANT ALL ON public.dc_talent TO service_role;

ALTER TABLE public.dc_talent ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can view all talent profiles"
  ON public.dc_talent FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create their own talent profile"
  ON public.dc_talent FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own talent profile"
  ON public.dc_talent FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own talent profile"
  ON public.dc_talent FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TRIGGER update_dc_talent_updated_at
  BEFORE UPDATE ON public.dc_talent
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_dc_talent_continent ON public.dc_talent (continent);
CREATE INDEX idx_dc_talent_score ON public.dc_talent (score DESC);