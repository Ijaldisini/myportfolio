-- TASK 10D.2D.1: Application-schema hardening (app-owned public objects)
-- Prisma migration: run via `prisma migrate deploy` using Session Pooler (5432).
-- No FORCE RLS. No storage policy changes. No global default revocations.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Preflight assertions (read-only, inside transaction; abort on drift)
DO $$
DECLARE t text;
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'must run as postgres (got %)', current_user;
  END IF;
  IF NOT (SELECT rolbypassrls FROM pg_roles WHERE rolname='postgres') THEN
    RAISE EXCEPTION 'postgres must have BYPASSRLS';
  END IF;
  IF NOT (SELECT rolbypassrls FROM pg_roles WHERE rolname='service_role') THEN
    RAISE EXCEPTION 'service_role must have BYPASSRLS';
  END IF;
  -- ownership + initial RLS/FORCE + ACL baseline for 16 tables
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=t
        AND pg_get_userbyid(c.relowner)='postgres'
        AND c.relrowsecurity IS FALSE AND c.relforcerowsecurity IS FALSE
    ) THEN RAISE EXCEPTION 'baseline mismatch for %', t; END IF;
    -- default ACL entries for anon/authenticated must be present pre-change
    IF NOT EXISTS (
      SELECT 1 FROM pg_default_acl d
      WHERE pg_get_userbyid(d.defaclrole)='postgres' AND d.defaclnamespace='public'::regnamespace
        AND d.defaclobjtype='r'
        AND d.defaclacl::text LIKE '%anon=arwdDxtm/postgres%'
        AND d.defaclacl::text LIKE '%authenticated=arwdDxtm/postgres%'
    ) THEN RAISE EXCEPTION 'default ACL baseline mismatch for %', t; END IF;
  END LOOP;
END $$;

-- 1. Enable RLS (no FORCE) on 16 approved public tables
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

-- 2. Narrowly revoke anon/authenticated table privileges (ALL includes MAINTAIN in PG17)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;

-- 3. Scoped postgres default-privilege changes (public schema only)
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES    FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM anon, authenticated;

-- Post-change catalog assertions (raise -> abort/rollback)
DO $$
DECLARE t text; p text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    '_prisma_migrations','about','admin_users','certificates','cv','experience',
    'hero','project_categories','project_images','project_tech_stacks','projects',
    'site_settings','skill_categories','skills','tech_stack_categories','tech_stacks'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=t AND c.relrowsecurity AND NOT c.relforcerowsecurity
    ) THEN RAISE EXCEPTION 'RLS not enabled/force changed on %', t; END IF;
    FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
      IF has_table_privilege('anon', 'public.'||t, p) OR has_table_privilege('authenticated', 'public.'||t, p) THEN
        RAISE EXCEPTION 'privilege % still granted to anon/authenticated on %', p, t;
      END IF;
      IF NOT has_table_privilege('postgres', 'public.'||t, p) THEN
        RAISE EXCEPTION 'postgres missing % on %', p, t;
      END IF;
      IF NOT has_table_privilege('service_role', 'public.'||t, p) THEN
        RAISE EXCEPTION 'service_role missing % on %', p, t;
      END IF;
    END LOOP;
    -- default ACL no longer grants anon/authenticated
    IF EXISTS (
      SELECT 1 FROM pg_default_acl d
      WHERE pg_get_userbyid(d.defaclrole)='postgres' AND d.defaclnamespace='public'::regnamespace
        AND d.defaclobjtype='r'
        AND (d.defaclacl::text LIKE '%anon=%' OR d.defaclacl::text LIKE '%authenticated=%')
    ) THEN RAISE EXCEPTION 'default ACL still grants anon/authenticated'; END IF;
  END LOOP;
END $$;

COMMIT;