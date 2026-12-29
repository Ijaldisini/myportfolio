-- TASK 10D.3B: Shared contact rate limiting (PostgreSQL-backed)
-- Prisma migration: run via `prisma migrate deploy` using Session Pooler (5432).
-- RLS enabled, FORCE RLS explicitly disabled. No public access policies.
-- No managed schema changes. Not approved for live deployment until owner approval.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- 1. Create rate limit counter table
CREATE TABLE public.rate_limit_counters (
    key text NOT NULL,
    window_start timestamptz NOT NULL,
    count integer NOT NULL DEFAULT 0,
    expires_at timestamptz NOT NULL,
    CONSTRAINT rate_limit_counters_pkey PRIMARY KEY (key, window_start),
    CONSTRAINT rate_limit_counters_count_check CHECK (count >= 0)
);

-- 2. Index for bounded expiration cleanup (no PostgreSQL TTL assumption)
CREATE INDEX rate_limit_counters_expires_at_idx ON public.rate_limit_counters (expires_at);

-- 3. Enable RLS; FORCE RLS remains disabled (service_role accesses via application)
ALTER TABLE public.rate_limit_counters ENABLE ROW LEVEL SECURITY;

-- 4. Default ACL hardening: revoke all direct table privileges from anon and authenticated
REVOKE ALL PRIVILEGES ON TABLE public.rate_limit_counters FROM anon, authenticated;

-- 5. Post-change catalog assertions (raise -> abort/rollback)
DO $$
DECLARE
    r RECORD;
BEGIN
    -- RLS enabled and FORCE RLS disabled
    IF NOT EXISTS (
        SELECT 1
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relname = 'rate_limit_counters'
          AND c.relrowsecurity
          AND NOT c.relforcerowsecurity
    ) THEN
        RAISE EXCEPTION 'RLS must be enabled and FORCE RLS disabled on rate_limit_counters';
    END IF;

    -- PostgreSQL ownership
    IF NOT EXISTS (
        SELECT 1
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        JOIN pg_roles owner_role ON owner_role.oid = c.relowner
        WHERE n.nspname = 'public'
          AND c.relname = 'rate_limit_counters'
          AND owner_role.rolname = 'postgres'
    ) THEN
        RAISE EXCEPTION 'rate_limit_counters must be owned by postgres';
    END IF;

    -- anon and authenticated: all table privileges absent
    FOR r IN SELECT rolname FROM (VALUES ('anon'), ('authenticated')) AS v(rolname) LOOP
        IF has_table_privilege(r.rolname, 'public.rate_limit_counters', 'SELECT') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'INSERT') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'UPDATE') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'DELETE') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'TRUNCATE') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'REFERENCES') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'TRIGGER') OR
           has_table_privilege(r.rolname, 'public.rate_limit_counters', 'MAINTAIN') THEN
            RAISE EXCEPTION '% still has privileges on rate_limit_counters', r.rolname;
        END IF;
    END LOOP;

    -- postgres and service_role: required table privileges present
    FOR r IN SELECT rolname FROM (VALUES ('postgres'), ('service_role')) AS v(rolname) LOOP
        IF NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'SELECT') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'INSERT') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'UPDATE') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'DELETE') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'TRUNCATE') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'REFERENCES') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'TRIGGER') OR
           NOT has_table_privilege(r.rolname, 'public.rate_limit_counters', 'MAINTAIN') THEN
            RAISE EXCEPTION '% missing privileges on rate_limit_counters', r.rolname;
        END IF;
    END LOOP;

    -- No explicit column ACLs
    IF EXISTS (
        SELECT 1
        FROM pg_attribute
        WHERE attrelid = 'public.rate_limit_counters'::regclass
          AND attacl IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'rate_limit_counters has explicit column ACLs';
    END IF;

    -- No public access policies
    IF EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'rate_limit_counters'
    ) THEN
        RAISE EXCEPTION 'rate_limit_counters has public access policies';
    END IF;
END $$;

COMMIT;
