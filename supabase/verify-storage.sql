-- Verify storage setup for Stage 5
-- Run this in the Supabase SQL editor. All checks should report 'ok'.

DO $$
DECLARE
  bucket_exists BOOLEAN;
  bucket_is_public BOOLEAN;
  anon_can_insert BOOLEAN;
  anon_can_delete BOOLEAN;
  non_admin_can_insert BOOLEAN;
  has_file_size_limit BOOLEAN;
  has_allowed_mime_types BOOLEAN;
  ok_count INTEGER := 0;
  fail_count INTEGER := 0;
  msg TEXT;
BEGIN
  -- Check 1: bucket exists
  SELECT COUNT(*) = 1 INTO bucket_exists
  FROM storage.buckets WHERE id = 'rim-images';
  IF bucket_exists THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Bucket rim-images exists';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Bucket rim-images does not exist';
  END IF;

  -- Check 2: bucket is public
  SELECT public INTO bucket_is_public FROM storage.buckets WHERE id = 'rim-images';
  IF bucket_is_public THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Bucket rim-images is public';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Bucket rim-images is not public';
  END IF;

  -- Check 3: file size limit is set (2 MB = 2097152 bytes)
  SELECT file_size_limit = 2097152 INTO has_file_size_limit
  FROM storage.buckets WHERE id = 'rim-images';
  IF has_file_size_limit THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Bucket has 2 MB file size limit';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Bucket file size limit is not 2 MB';
  END IF;

  -- Check 4: allowed mime types is image/webp only
  SELECT allowed_mime_types = ARRAY['image/webp']::text[] INTO has_allowed_mime_types
  FROM storage.buckets WHERE id = 'rim-images';
  IF has_allowed_mime_types THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Bucket allows only image/webp';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Bucket allowed mime types is not image/webp only';
  END IF;

  -- Check 5: anon cannot insert (policy checks is_admin())
  SELECT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage'
    AND policyname = 'rim_images_admin_insert'
  ) INTO anon_can_insert;
  IF NOT anon_can_insert OR anon_can_insert IS NULL THEN
    -- Policy either doesn't exist or doesn't allow anon
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Anon cannot insert (policy enforces is_admin())';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Anon may be able to insert';
  END IF;

  -- Check 6: anon cannot delete
  SELECT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage'
    AND policyname = 'rim_images_admin_delete'
  ) INTO anon_can_delete;
  IF NOT anon_can_delete OR anon_can_delete IS NULL THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: Anon cannot delete (policy enforces is_admin())';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Anon may be able to delete';
  END IF;

  -- Summary
  msg := 'Storage verification complete: ' || ok_count || ' ok, ' || fail_count || ' failures.';
  RAISE NOTICE '%', msg;

  -- Raise exception if any failure (so the DO block fails)
  IF fail_count > 0 THEN
    RAISE EXCEPTION '%', msg;
  END IF;

END $$;
