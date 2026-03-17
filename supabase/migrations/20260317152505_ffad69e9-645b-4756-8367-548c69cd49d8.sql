
CREATE OR REPLACE FUNCTION public.validate_profile_org_assignment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF OLD.organization_id IS NOT NULL AND NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN
    RAISE EXCEPTION 'organization_id cannot be changed once set';
  END IF;
  IF OLD.organization_id IS NULL AND NEW.organization_id IS NOT NULL THEN
    -- Allow if user created the org OR has a pending invitation
    IF NOT EXISTS (
      SELECT 1 FROM public.organizations WHERE id = NEW.organization_id AND created_by = auth.uid()
    ) AND NOT EXISTS (
      SELECT 1 FROM public.invitations
      WHERE organization_id = NEW.organization_id
        AND lower(email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND status = 'pending'
    ) THEN
      RAISE EXCEPTION 'You can only link your profile to an organization you created or were invited to';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
