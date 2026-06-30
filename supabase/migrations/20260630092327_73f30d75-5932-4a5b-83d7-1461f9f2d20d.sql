-- Reputation aggregate columns on providers
ALTER TABLE public.dc_providers
  ADD COLUMN IF NOT EXISTS avg_rating numeric(3,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_count integer NOT NULL DEFAULT 0;

-- Reviews table
CREATE TABLE public.dc_provider_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  reviewer_name text,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  quality_rating integer CHECK (quality_rating BETWEEN 1 AND 5),
  communication_rating integer CHECK (communication_rating BETWEEN 1 AND 5),
  timeliness_rating integer CHECK (timeliness_rating BETWEEN 1 AND 5),
  title text,
  comment text,
  opportunity_id uuid REFERENCES public.dc_opportunities(id) ON DELETE SET NULL,
  evidence_link text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_id, reviewer_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_provider_reviews TO authenticated;
GRANT SELECT ON public.dc_provider_reviews TO anon;
GRANT ALL ON public.dc_provider_reviews TO service_role;

ALTER TABLE public.dc_provider_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews"
  ON public.dc_provider_reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own reviews"
  ON public.dc_provider_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can update their own reviews"
  ON public.dc_provider_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = reviewer_id)
  WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can delete their own reviews"
  ON public.dc_provider_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = reviewer_id);

CREATE TRIGGER trg_provider_reviews_updated_at
  BEFORE UPDATE ON public.dc_provider_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Recompute provider reputation aggregates
CREATE OR REPLACE FUNCTION public.recompute_provider_reputation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  pid uuid := COALESCE(NEW.provider_id, OLD.provider_id);
BEGIN
  UPDATE public.dc_providers p
    SET avg_rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM public.dc_provider_reviews WHERE provider_id = pid), 0),
        review_count = (SELECT COUNT(*) FROM public.dc_provider_reviews WHERE provider_id = pid),
        updated_at = now()
    WHERE p.id = pid;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_recompute_provider_reputation
  AFTER INSERT OR UPDATE OR DELETE ON public.dc_provider_reviews
  FOR EACH ROW EXECUTE FUNCTION public.recompute_provider_reputation();