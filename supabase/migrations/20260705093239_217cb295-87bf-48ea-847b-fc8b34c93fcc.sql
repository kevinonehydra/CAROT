-- Correct talent permissions: keep broad writes available for owner-scoped RLS, but do not grant broad read access.
REVOKE SELECT ON public.dc_talent FROM anon, authenticated;
GRANT SELECT (id, full_name, years_experience) ON public.dc_talent TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.dc_talent TO authenticated;
GRANT ALL ON public.dc_talent TO service_role;
