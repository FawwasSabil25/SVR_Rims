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

-- Drop legacy policy names and the final names so this file is safe to re-run.
DROP POLICY IF EXISTS "rim_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_read" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "rim_images_admin_delete" ON storage.objects;
DROP POLICY IF EXISTS "Admin can read rim images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can upload rim images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can update rim images" ON storage.objects;
DROP POLICY IF EXISTS "Admin can delete rim images" ON storage.objects;

-- Final admin-only policy set. All four policies are TO authenticated and
-- require public.is_admin() for the rim-images bucket.
CREATE POLICY "Admin can read rim images" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );

CREATE POLICY "Admin can upload rim images" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );

CREATE POLICY "Admin can update rim images" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'rim-images'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );

CREATE POLICY "Admin can delete rim images" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'rim-images'
    AND public.is_admin()
  );
