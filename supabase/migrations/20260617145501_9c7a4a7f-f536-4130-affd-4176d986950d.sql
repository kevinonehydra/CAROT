CREATE OR REPLACE FUNCTION public.can_assign_profile_org(_user_id uuid, _new_org uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    _new_org IS NULL
    OR _new_org = (SELECT organization_id FROM public.profiles WHERE user_id = _user_id)
    OR EXISTS (
      SELECT 1 FROM public.organizations
      WHERE id = _new_org AND created_by = _user_id
    )
    OR EXISTS (
      SELECT 1 FROM public.invitations
      WHERE organization_id = _new_org
        AND lower(email) = lower((SELECT email FROM auth.users WHERE id = _user_id))
        AND status = 'accepted'
        AND expires_at > now()
    )
$function$;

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
    IF NOT EXISTS (
      SELECT 1 FROM public.organizations WHERE id = NEW.organization_id AND created_by = auth.uid()
    ) AND NOT EXISTS (
      SELECT 1 FROM public.invitations
      WHERE organization_id = NEW.organization_id
        AND lower(email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND status = 'accepted'
        AND expires_at > now()
    ) THEN
      RAISE EXCEPTION 'You can only link your profile to an organization you created or were invited to';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;