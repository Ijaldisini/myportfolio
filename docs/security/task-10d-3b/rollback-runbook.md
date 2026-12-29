# TASK 10D.3B — rollback review (not approved for execution)

- **Not applied:** no database rollback or Prisma history change is needed.
- **Successfully applied:** roll back the application first and drain in-flight requests and old instances that use `rate_limit_counters`. Confirm the replacement contact endpoint has approved abuse protection, or disable the endpoint. Back up counter data if needed; dropping the table resets quota history. Use a separately reviewed forward Prisma migration for the drop and the corresponding schema change; deploy it through the approved migration process. Retain the original applied migration and its history. `rollback.sql` is a review artifact, not a complete Prisma rollback and not a second operation to run after the forward migration.
- **Failed migration:** inspect Prisma history and actual catalog state first. If an approved recovery restores the pre-migration state, use Prisma's `migrate resolve --rolled-back` only for the failed migration, not a successfully applied one. Never manually edit `_prisma_migrations`.

Review the deployment plan, application compatibility, and database permissions before any execution. `verification_queries.sql` is read-only; do not run it on a live database without owner approval.

## TASK 10D.3B.2B — Isolated verification closeout

**CONDITIONALLY COMPLETE.** PostgreSQL 17.12, loopback only, disposable SCRAM credentials, and a workspace without actual `.env` files. No Supabase access, email delivery, or deployment.

- The first replay failed with `record "r" is not assigned yet`: the ownership query reused the PL/pgSQL loop record name as a `pg_roles` alias. Renamed the ownership alias to `owner_role`; the loop and assertions were unchanged.
- **RED:** The same real quota case passed under UTC (exit 0) but failed under `Asia/Jakarta` (exit 1): the daily counter at its limit did not block the next request. PostgreSQL reported `2026-12-27T17:37:54.937Z`; PrismaPg decoded `2026-12-28T00:37:54.937Z`. A bound Date at `00:00Z` reached PostgreSQL as `00:00+07`. The wrong daily window missed the seeded counter.
- **GREEN:** Read database epoch milliseconds after the advisory lock; bind UTC ISO strings with explicit `timestamptz` casts. Real Jakarta integration exited 0.

All five replayed in order. Deploy, post-deploy status, and history checks exited 0. All entries finished, none rolled back, and raw-byte checksums matched. The four historical files were unchanged:

| Migration | SHA-256 |
|---|---|
| `0_init` | `7b08db50c7a2341b213b536181fc44b2deace9adcb2a441fd64df85c747e03db` |
| `20261227000000_add_site_settings` | `77a579f5f6efdef83d7fcf31d49a65c7b5155a05d2fbe9afb7691fb3e7291bf2` |
| `20261227000001_enforce_site_settings_singleton` | `4fe6814d019584c3261aad95cd7b6830aefa76908b0c94b902836a70379f7aa9` |
| `20261227213000_hardening_public_objects` | `a3ddfea64fd661a5e706ac9eb64e9948fc16fd5b35c5827b0c8b98621af890de` |
| `20261227220000_add_contact_rate_limit` (pending live) | `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f` |

Catalog checks passed: owner `postgres`, RLS enabled, FORCE disabled, no policies or column ACLs, composite PK, expiry index, nonnegative count constraint, and retained default ACL hardening. Effective privileges including `MAINTAIN`: anon/authenticated 0/8 each, postgres/service_role 8/8 each. Actual SELECT denied for anon and authenticated.

| Real concurrency case | Admitted | Denied | Committed hourly | Committed daily |
|---|---:|---:|---:|---:|
| Same client | 5 | 4 | 5 | 5 |
| Distinct clients | 20 | 6 | 20 | 20 |
| Daily counter seeded to 49 | 1 | 7 | 1 | 50 |

Basic quotas, latest-window `Retry-After`, and denial without writes passed. Lock waiters saw newly committed counters; commit and rollback released the lock. Deliberate contention returned SQLSTATE `57014` with no partial writes. Injected second-increment and cleanup failures rolled back the reservation. Cleanup removed 100 of 150 expired rows, skipped the locked row, preserved 3 active rows, and did not repeat on later admissions in the same hour or on denial. UTC window starts and expiries passed; **actual UTC hour and midnight crossings were not tested**. Isolated rollback SQL exited 0, removed the intended table and dependent indexes, and preserved unrelated objects and Prisma history.

Final automated checks: targeted 27/27, full 130/130, TypeScript passed, ESLint zero errors and existing warnings in `AboutForm.tsx` and `HeroForm.tsx`, non-live Webpack build 37/37 static pages. All exited 0. Graceful shutdown exited 0; `pg_isready` exited 2. Postmaster, listener, and disposable data/workspace were absent.

## Handoff — TASK 10D.3B.2C Live Migration Readiness

**Start at owner review, not execution.** Branch `task-10b-auth-hardening`, HEAD `4d5d5f8`; nothing staged. Use the pending migration and full checksum above. Reuse completed evidence; do not repeat local tests/builds or replay without a relevant change.

**Architecture:** PostgreSQL shared counters, fixed UTC windows (5/IP hourly, 20 global hourly, 50 global daily), server-only HMAC client keys, Vercel-only proxy trust with shared unknown fallback. `ReadCommitted` and a transaction-scoped advisory lock serialize quota writes. Database epoch time is read after locking. Prisma `maxWait` 2 s, transaction timeout 5 s, SQL lock and statement timeouts 2 s. Cleanup runs in the first admitted reservation per UTC hour, limited to 100 expired rows; failures fail closed. Migration lock/statement timeouts are 5 s/30 s.

**Evidence:** Under `%LOCALAPPDATA%\Temp\opencode`: `10d-resume-037049349a` (UTC control), `10d-resume-ebe493aa13` (Jakarta RED), `10d-resume-ec1cf27228` (Jakarta GREEN, history, catalog, rollback, shutdown). See `real-prismapg.out` / `.err` in each directory. Build logs: `10d-build-recovery/copy.stdout.log` and `copy.stderr.log`. Automated test, TypeScript and ESLint exit codes are recorded in the session output.

**Working tree inventory:**

- Modified tracked: `.env.example`, `docs/planning/01_PRD.md`, `prisma/schema.prisma`, `src/app/api/contact/route.ts`, `src/features/contact/components/ContactSection.tsx`, `tests/input-security.test.cjs`, `tests/server-config.test.cjs`.
- Untracked: `docs/security/task-10d-3b/rollback-runbook.md`, `docs/security/task-10d-3b/rollback.sql`, `docs/security/task-10d-3b/verification_queries.sql`, `prisma/migrations/20261227220000_add_contact_rate_limit/migration.sql`, `src/lib/client-ip.ts`, `src/services/rate-limiter.service.ts`, `tests/contact-rate-limit.regression.test.cjs`, `tests/contact-rate-limit.test.cjs`, `tmp_repro.mjs` (preserve; exclude from any future commit).

**Live gates:** Obtain explicit owner approval before connecting or executing. Qualify strict hostname and CA-chain verification independently for libpq, Prisma CLI, and PrismaPg over the Session Pooler (5432). `DATABASE_URL` is used; `DIRECT_URL` DNS remains unresolved and is not a fallback. Confirm target identity, expected migration history and checksums, only the pinned migration pending, no relevant drift, and compatible ownership, roles, default ACLs and runtime RLS access. Require a fresh protected backup and archive inspection; this does not prove restorability or cover Storage object bytes. Confirm recovery authority and limitations. Provision `RATE_LIMIT_HMAC_SECRET` as a separate owner-only server secret without printing it. Scope any later approval to one named target, one pinned migration, and read-only post-checks. No live quota tests, recovery mutations, deployment, or application rollout under that approval.

## TASK 10D.3B.2C — Gate C: Protected Database Backup (COMPLETE)

**Backup details:**
- Backup path: `D:\Radit\myportfolio-backups\task-10d-3b\20261228-112841\backup-20261228-112841.custom`
- SHA-256 checksum: `AA9824546DD9532FC7E7B83CEDBB151CFCD825187BBD427B7C97EEBCBA4BFD33`
- File size: 42,917 bytes
- UTC creation timestamp: `2026-12-28T04:29:52.132Z`
- Tool versions: pg_dump 17.12, pg_restore 17.12, psql 17.12
- Format: PostgreSQL custom-format logical backup
- Schema scope: `public` only
- TLS configuration: `PGSSLMODE=verify-full`, `PGSSLROOTCERT=<Supabase CA>`, `PGCONNECT_TIMEOUT=8`
- Target identity: `postgres` DB, user `postgres`, PG 17.6, Session Pooler port 5432
- Project identity: Project ref `ezwbsrtncpnvwluppnrq` in DATABASE_URL user

**Verification results:**
- pg_dump exit code: PASS (0)
- Nonempty archive: PASS (42,917 bytes)
- pg_restore --list exit code: PASS (0)
- TOC entries: PASS (124 entries)
- `_prisma_migrations` present: PASS
- All 16 public tables present: PASS

**Recovery limitations:**
- Archive listing and checksum verification are not proof of successful restoration — full restoration test remains out of scope for this phase.
- Storage object bytes are not covered by this backup.
- `DIRECT_URL` DNS unresolved — not used, not a fallback.

**Carried forward blocker:** Prisma CLI hostname verification NOT established (see Gate B report §6 limitation #1). Owner decision needed before Gate D: accept this limitation or require alternative (e.g., import Supabase CA into Windows CurrentUser trust store — writeable without admin — then use `sslmode=verify-full` + `sslrootcert=system`).

**Gate C exit (historical):** backup archive reference and checksum recorded. Execution-time freshness must be verified separately.

## Gate D — Stopped before live access

At `2026-12-28T04:41:18Z`, the Gate C archive matched its recorded size and SHA-256. `pg_restore --list` exited 0 with 124 TOC entries. Restoration was not tested. No evidence ruled out intervening writes, so the archive was not accepted as the execution recovery point. An unlisted modification to `src/app/icon.png` was preserved and needs owner confirmation. No connection to the named development Session Pooler was made; no migration exit code or live history result exists. No rollback or history reconciliation is needed for this attempt. Obtain separate backup-refresh approval before resuming. Gate E remains unauthorized.

## Gate D — Completed after authorized backup refresh

The owner confirmed the write-free window through result reporting and confirmed the intentional `src/app/icon.png` change. Fresh preflight passed for the approved PostgreSQL 17.6 development Session Pooler. The four historical checksums matched and Prisma status reported only `20261227220000_add_contact_rate_limit` pending.

Recovery archive: `D:/Radit/myportfolio-backups/task-10d-3b/2026-12-28T04-47-53-208Z/backup.custom`, created `2026-12-28T04:47:54.145Z`, 42,917 bytes, SHA-256 `41ea03023cba9f356b5ab41d382d97df3a1c349e4d878b8599569c193c767647`. Dump and archive listing both exited 0; all 16 public tables and data entries, including `_prisma_migrations`, were listed. Owner-only FullControl ACLs and the archive's read-only attribute were checked. The archive is not immutable; restoration was not tested and Storage object bytes are excluded.

`prisma migrate deploy` ran once over qualified TLS, `2026-12-28T04:47:59.208Z`–`2026-12-28T04:48:02.854Z`, native exit 0. Immediate read-only confirmation found five completed, non-rolled-back migrations, including `20261227220000_add_contact_rate_limit` with checksum `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f`. `public.rate_limit_counters` exists. No rollback or reconciliation ran during Gate D.

## Gate E — Read-only verification complete

At `2026-12-28T04:51:21.716Z`, portable `psql` 17.12 exited 0. An initial local JavaScript parse failure made no connection. All five history rows and raw-byte checksums matched; none were unfinished or rolled back. The empty rate-limit table matched the pinned migration. All 17 public tables, 544 privilege checks, default ACLs and Storage baseline matched. No database changes or recovery actions ran. TASK 10D.3B is conditionally complete; see the readiness plan for pending runtime, deployment and recovery limitations.
