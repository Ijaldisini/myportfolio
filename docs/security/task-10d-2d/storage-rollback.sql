-- Storage rollback: recreate only the INSERT policy (no app grants).
-- Execute as a role with authority over storage.objects.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Authority assertion
DO $$
BEGIN
  IF NOT (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) THEN
    IF NOT pg_has_role(current_user, (SELECT relowner FROM pg_class WHERE relname='objects' AND relnamespace='storage'::regnamespace), 'USAGE') THEN
      RAISE EXCEPTION 'insufficient authority to modify storage.objects policies';
    END IF;
  END IF;
END $$;

-- Preconditions
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow upload portfolio'
  ) THEN RAISE EXCEPTION 'upload policy already present'; END IF;
  IF (SELECT count(*) FROM storage.buckets WHERE id IN ('portfolio','certificates','cv') AND public IS TRUE) <> 3 THEN
    RAISE EXCEPTION 'bucket configuration changed'; END IF;
END $$;

CREATE POLICY "Allow upload portfolio" ON storage.objects
  FOR INSERT TO public
  WITH CHECK (bucket_id = 'portfolio'::text);

-- Postconditions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='storage' AND tablename='objects' AND policyname='Allow upload portfolio'
      AND permissive='PERMISSIVE' AND roles='{public}' AND cmd='INSERT'
      AND with_check='(bucket_id = ''portfolio''::text)'
  ) THEN RAISE EXCEPTION 'policy not recreated with exact definition'; END IF;
END $$;

COMMIT;