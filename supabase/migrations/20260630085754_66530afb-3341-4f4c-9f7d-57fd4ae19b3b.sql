CREATE TABLE public.dc_learning_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  pathway_id TEXT NOT NULL,
  completed_steps INTEGER[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'in_progress',
  target_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, pathway_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_learning_progress TO authenticated;
GRANT ALL ON public.dc_learning_progress TO service_role;

ALTER TABLE public.dc_learning_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own learning progress"
ON public.dc_learning_progress FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_dc_learning_progress_updated_at
BEFORE UPDATE ON public.dc_learning_progress
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();