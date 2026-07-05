-- Prevent cross-user notification content injection.
-- Authenticated users may only directly insert notifications for THEMSELVES.
-- Cross-user notifications must go through the SECURITY DEFINER create_notification
-- function, which authorizes the relationship and sanitizes/truncates content server-side.

DROP POLICY IF EXISTS "Users can create authorized notifications" ON public.dc_notifications;

CREATE POLICY "Users can create their own notifications"
ON public.dc_notifications
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND user_id = auth.uid()
  AND length(btrim(title)) > 0
);

-- Allow the trusted server-side constructor to be called by signed-in users.
GRANT EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) TO authenticated;