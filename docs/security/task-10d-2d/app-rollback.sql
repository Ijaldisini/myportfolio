-- Application rollback (outside Prisma migrations). No storage policy changes.
-- Requires separate owner approval before execution.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Preflight: forward must have been applied (RLS on, anon/authenticated no table privs)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=t AND c.relrowsecurity AND NOT c.relforcerowsecurity
    ) THEN RAISE EXCEPTION 'forward not applied: RLS state on %', t; END IF;
    IF has_table_privilege('anon', 'public.'||t, 'SELECT') OR has_table_privilege('authenticated', 'public.'||t, 'SELECT') THEN
      RAISE EXCEPTION 'forward not applied: anon/authenticated still has SELECT on %', t; END IF;
  END LOOP;
END $$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
    EXECUTE format('GRANT ALL PRIVILEGES ON TABLE public.%I TO anon, authenticated', t);
  END LOOP;
END $$;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON TABLES    TO anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT ALL ON FUNCTIONS TO anon, authenticated;

-- Postconditions: baseline restored (RLS off, anon/authenticated SELECT restored)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    IF EXISTS (
      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=t AND c.relrowsecurity
    ) THEN RAISE EXCEPTION 'RLS still enabled on %', t; END IF;
    IF NOT has_table_privilege('anon', 'public.'||t, 'SELECT') OR NOT has_table_privilege('authenticated', 'public.'||t, 'SELECT') THEN
      RAISE EXCEPTION 'privileges not restored on %', t; END IF;
  END LOOP;
END $$;

COMMIT;