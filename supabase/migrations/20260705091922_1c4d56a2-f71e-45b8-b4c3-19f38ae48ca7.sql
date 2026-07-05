
-- Public 'logos' bucket: logos are served via public object URLs (getPublicUrl),
-- which do not require an RLS SELECT policy. Removing the broad SELECT policy
-- prevents anonymous/authenticated clients from LISTING all files in the bucket
-- while direct public URL access to individual logos keeps working.
DROP POLICY IF EXISTS "Anyone can view logos" ON storage.objects;
