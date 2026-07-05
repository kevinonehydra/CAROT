
-- audit_team_members.email is written on audit creation but never displayed.
-- Remove read access to the email column from client roles; service_role keeps it.
REVOKE SELECT (email) ON public.audit_team_members FROM anon;
REVOKE SELECT (email) ON public.audit_team_members FROM authenticated;
