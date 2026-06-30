-- Per-user alert preferences (which categories to mute)
CREATE TABLE public.dc_alert_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  muted_categories TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_alert_preferences TO authenticated;
GRANT ALL ON public.dc_alert_preferences TO service_role;

ALTER TABLE public.dc_alert_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own alert preferences"
  ON public.dc_alert_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_dc_alert_preferences_updated_at
  BEFORE UPDATE ON public.dc_alert_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Dedupe log: which signals have already been pushed to a user's bell
CREATE TABLE public.dc_alert_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  signal_key TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, signal_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_alert_log TO authenticated;
GRANT ALL ON public.dc_alert_log TO service_role;

ALTER TABLE public.dc_alert_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own alert log"
  ON public.dc_alert_log FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);