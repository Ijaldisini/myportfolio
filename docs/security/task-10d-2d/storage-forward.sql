-- Storage forward: drop only the unsafe public INSERT policy.
-- Retains Allow read portfolio (SELECT). No bucket changes, no URL changes.
-- Authority check: executor must be owner of storage.objects or superuser.
-- Evidence: storage.objects owner = supabase_storage_admin; postgres rolsuper=false
-- and postgres is not a member of supabase_storage_admin -> authority NOT established here.
-- If authority cannot be established, STOP and use a separately approved Dashboard SQL Editor session.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Authority assertion (read-only, abort if unauthorized)
DO $$
BEGIN
  IF NOT (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) THEN
    IF NOT pg_has_role(current_user, (SELECT relowner FROM pg_class WHERE relname='objects' AND relnamespace='storage'::regnamespace), 'USAGE') THEN
      RAISE EXCEPTION 'insufficient authority to modify storage.objects policies';
    END IF;
  END IF;
END $$;

-- Baseline assertions: full policy definitions, SELECT retained, buckets unchanged
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow upload portfolio'
      AND permissive='PERMISSIVE' AND roles='{public}' AND cmd='INSERT'
      AND qual IS NULL AND with_check='(bucket_id = ''portfolio''::text)'
  ) THEN RAISE EXCEPTION 'upload policy definition mismatch or absent'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow read portfolio'
      AND permissive='PERMISSIVE' AND roles='{public}' AND cmd='SELECT'
      AND qual='(bucket_id = ''portfolio''::text)' AND with_check IS NULL
  ) THEN RAISE EXCEPTION 'SELECT policy must be retained'; END IF;
  IF (SELECT count(*) FROM storage.buckets WHERE id IN ('portfolio','certificates','cv') AND public IS TRUE) <> 3 THEN
    RAISE EXCEPTION 'bucket configuration changed';
  END IF;
END $$;

DROP POLICY "Allow upload portfolio" ON storage.objects;

-- Post-change assertion
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow upload portfolio'
  ) THEN RAISE EXCEPTION 'upload policy still present'; END IF;
  -- SELECT policy still present
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow read portfolio'
  ) THEN RAISE EXCEPTION 'SELECT policy unexpectedly removed'; END IF;
END $$;

COMMIT;