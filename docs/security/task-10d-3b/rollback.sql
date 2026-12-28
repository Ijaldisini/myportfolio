-- TASK 10D.3B rollback: shared contact rate limiting
-- Separate rollback SQL. DO NOT EXECUTE without separate owner approval.
-- Drops the rate_limit_counters table and its privileges/indexes/policies.
-- Previously applied migrations must remain unchanged.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Table-level grants, indexes, constraints, and policies disappear with the table.
DROP TABLE IF EXISTS public.rate_limit_counters;

COMMIT;
