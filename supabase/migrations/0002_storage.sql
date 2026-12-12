-- Stage 5: Supabase Storage bucket for rim images
-- Run this in the Supabase SQL editor.

-- Create bucket rim-images as public (readable by everyone, writes only by admins)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'rim-images',
  'rim-images',
  true,
  2097152,
  ARRAY['image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Drop policies first to avoid errors on re-run
DROP POLICY IF EXISTS "rim_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_delete" ON storage.objects;

-- Public read policy
CREATE POLICY "rim_images_public_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'rim-images');

-- Admin insert policy (via is_admin())
CREATE POLICY "rim_images_admin_insert" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );

-- Admin delete policy (via is_admin())
CREATE POLICY "rim_images_admin_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );
