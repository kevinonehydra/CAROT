
-- Make the evidence bucket public so AI can access uploaded photos
UPDATE storage.buckets SET public = true WHERE id = 'evidence';

-- Allow public read access to evidence files
CREATE POLICY "Evidence files are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'evidence');
