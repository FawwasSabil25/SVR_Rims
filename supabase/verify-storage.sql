-- Verify storage setup for rim images
-- Run this in the Supabase SQL editor. All checks should report 'OK'.

DO $$
DECLARE
  bucket_exists BOOLEAN;
  bucket_is_public BOOLEAN;
  has_file_size_limit BOOLEAN;
  has_allowed_mime_types BOOLEAN;
  legacy_count INTEGER;
  public_select_count INTEGER;
  policy_ok BOOLEAN;
  expected RECORD;
  p RECORD;
  normalized_qual TEXT;
  normalized_check TEXT;
  expected_condition CONSTANT TEXT := $cond$bucket_id='rim-images'andis_admin()$cond$;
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

  -- Checks 5-8: the four final admin-only policies, including role and conditions
  FOR expected IN
    SELECT *
    FROM (VALUES
      ('Admin can read rim images', 'SELECT', true, false),
      ('Admin can upload rim images', 'INSERT', false, true),
      ('Admin can update rim images', 'UPDATE', true, true),
      ('Admin can delete rim images', 'DELETE', true, false)
    ) AS t(policy_name, expected_cmd, needs_qual, needs_with_check)
  LOOP
    SELECT * INTO p
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = expected.policy_name;

    IF NOT FOUND THEN
      fail_count := fail_count + 1;
      RAISE NOTICE 'FAIL: Policy "%" is missing', expected.policy_name;
      CONTINUE;
    END IF;

    -- Normalize pg_get_expr output: lowercase, no whitespace/quotes/parens/schema cast.
    normalized_qual := regexp_replace(lower(coalesce(p.qual, '')), '[[:space:]]+', '', 'g');
    normalized_qual := replace(replace(replace(replace(normalized_qual, '"', ''), '::text', ''), 'public.', ''), '(', '');
    normalized_qual := replace(normalized_qual, ')', '');

    normalized_check := regexp_replace(lower(coalesce(p.with_check, '')), '[[:space:]]+', '', 'g');
    normalized_check := replace(replace(replace(replace(normalized_check, '"', ''), '::text', ''), 'public.', ''), '(', '');
    normalized_check := replace(normalized_check, ')', '');

    policy_ok :=
      p.cmd = expected.expected_cmd
      AND p.roles::text[] = ARRAY['authenticated']::text[]
      AND CASE
        WHEN expected.needs_qual AND expected.needs_with_check THEN
          p.qual IS NOT NULL
          AND normalized_qual = expected_condition
          AND p.with_check IS NOT NULL
          AND normalized_check = expected_condition
        WHEN expected.needs_qual THEN
          p.qual IS NOT NULL
          AND normalized_qual = expected_condition
          AND p.with_check IS NULL
        WHEN expected.needs_with_check THEN
          p.qual IS NULL
          AND p.with_check IS NOT NULL
          AND normalized_check = expected_condition
        ELSE FALSE
      END;

    IF policy_ok THEN
      ok_count := ok_count + 1;
      RAISE NOTICE 'OK: Policy "%" is % to authenticated with the expected condition',
        expected.policy_name, expected.expected_cmd;
    ELSE
      fail_count := fail_count + 1;
      RAISE NOTICE 'FAIL: Policy "%" mismatch (expected cmd=%, roles={authenticated}, condition=% as required for that command; got cmd=%, roles=%, qual=%, with_check=%)',
        expected.policy_name, expected.expected_cmd, expected_condition, p.cmd, p.roles, p.qual, p.with_check;
    END IF;
  END LOOP;

  -- Check 9: no legacy rim_images_* policy names remain
  SELECT count(*) INTO legacy_count
  FROM pg_policies
  WHERE schemaname = 'storage'
    AND tablename = 'objects'
    AND policyname::text ~ '^rim_images_';

  IF legacy_count = 0 THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: No legacy rim_images_* policies remain';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Found % legacy rim_images_* policy/policies on storage.objects', legacy_count;
  END IF;

  -- Check 10: no public (or anon) SELECT policy on rim-images
  SELECT count(*) INTO public_select_count
  FROM pg_policies
  WHERE schemaname = 'storage'
    AND tablename = 'objects'
    AND cmd IN ('SELECT', 'ALL')
    AND (
      roles::text[] && ARRAY['public', 'anon']::text[]
      OR policyname = 'rim_images_public_read'
    )
    AND (
      policyname = 'rim_images_public_read'
      OR qual IS NULL
      OR btrim(lower(qual)) IN ('true', '(true)')
      OR qual ILIKE '%rim-images%'
    );

  IF public_select_count = 0 THEN
    ok_count := ok_count + 1;
    RAISE NOTICE 'OK: No public SELECT policy exists on rim-images';
  ELSE
    fail_count := fail_count + 1;
    RAISE NOTICE 'FAIL: Found % public SELECT policy/policies on storage.objects for rim-images', public_select_count;
  END IF;

  -- Summary
  msg := 'Storage verification complete: ' || ok_count || ' ok, ' || fail_count || ' failures.';
  RAISE NOTICE '%', msg;

  -- Raise exception if any failure (so the DO block fails)
  IF fail_count > 0 THEN
    RAISE EXCEPTION '%', msg;
  END IF;

END $$;
