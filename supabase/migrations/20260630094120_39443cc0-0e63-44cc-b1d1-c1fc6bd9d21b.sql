-- Part 17: Allow public (anonymous) read access to provider passports so they
-- can be shared via public profile links and indexed/read by crawlers.
GRANT SELECT ON public.dc_providers TO anon;

CREATE POLICY "Public can view provider passports"
ON public.dc_providers
FOR SELECT
TO anon
USING (true);

-- Allow public read of reviews so the shared passport shows reputation.
GRANT SELECT ON public.dc_provider_reviews TO anon;

CREATE POLICY "Public can view provider reviews"
ON public.dc_provider_reviews
FOR SELECT
TO anon
USING (true);