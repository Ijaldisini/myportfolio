-- TASK 10D.3B verification queries. Read-only. DO NOT EXECUTE against live DB without owner approval.

-- 1. Table exists and is owned by postgres
SELECT c.relname, r.rolname AS owner, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
JOIN pg_roles r ON r.oid = c.relowner
WHERE n.nspname = 'public' AND c.relname = 'rate_limit_counters';

-- 2. RLS enabled, FORCE RLS disabled
SELECT relrowsecurity AS rls_enabled, relforcerowsecurity AS force_rls
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname = 'rate_limit_counters';

-- 3. Effective privileges for anon, authenticated, postgres, service_role
SELECT v.rolname,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'SELECT') AS select_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'INSERT') AS insert_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'UPDATE') AS update_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'DELETE') AS delete_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'TRUNCATE') AS truncate_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'REFERENCES') AS references_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'TRIGGER') AS trigger_priv,
       has_table_privilege(v.rolname, 'public.rate_limit_counters', 'MAINTAIN') AS maintain_priv
FROM (VALUES ('anon'), ('authenticated'), ('postgres'), ('service_role')) AS v(rolname);

-- 4. No explicit column ACLs
SELECT attname, attacl
FROM pg_attribute
WHERE attrelid = 'public.rate_limit_counters'::regclass
  AND attacl IS NOT NULL;

-- 5. No public access policies
SELECT * FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'rate_limit_counters';

-- 6. Expiration index exists
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public' AND tablename = 'rate_limit_counters';

-- 7. Check constraint count >= 0
SELECT conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'public.rate_limit_counters'::regclass;
