-- Stage 10: restrict storage listing/select to admins.
-- Public object URLs keep working because the rim-images bucket stays public.
-- Run this in the Supabase SQL editor.

DROP POLICY IF EXISTS "rim_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_read" ON storage.objects;

CREATE POLICY "rim_images_admin_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );
