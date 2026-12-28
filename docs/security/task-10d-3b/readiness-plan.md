# TASK 10D.3B.2C — Live Migration Readiness Plan

**Target migration:** `20261227220000_add_contact_rate_limit`
**Expected raw-byte SHA-256:** `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f`
**Branch:** `task-10b-auth-hardening` · **HEAD:** `4d5d5f8` (uncommitted, nothing staged)
**Target:** named Supabase PostgreSQL target, Session Pooler port 5432, `DATABASE_URL` only
**Connection constraint:** `DIRECT_URL` DNS unresolved — not a fallback. No insecure TLS, no silent verification downgrade.

## 1. Status snapshot — completed evidence (do not repeat)

| Item | Evidence | Status |
|---|---|---|
| Five isolated PostgreSQL migration replays | `10d-resume-037049349a` (UTC control), `10d-resume-ebe493aa13` (Jakarta RED), `10d-resume-ec1cf27228` (Jakarta GREEN + history/catalog/rollback/shutdown) under `%LOCALAPPDATA%\Temp\opencode` | Complete |
| Real PrismaPg under Asia/Jakarta | GREEN: epoch-ms reads + explicit UTC ISO `timestamptz` binds; Jakarta exit 0 | Complete |
| Quota + concurrency verification | 5/IP hourly, 20 global hourly, 50 global daily; 5/4 same client, 20/6 distinct, 1/7 at daily 49 | Complete |
| Database security assertions | RLS on, FORCE off, no policies/column ACLs, composite PK, expiry index, nonnegative check; anon/authenticated 0/8, postgres/service_role 8/8 incl. MAINTAIN; SELECT denied for anon/authenticated | Complete |
| Advisory locks + atomic rollback | Lock visibility/timeout/release; SQLSTATE `57014` no partial writes; injected failures rolled back; rollback SQL removed only intended table + dependents | Complete |
| Bounded expiration cleanup | Removed 100/150 expired rows, skipped locked row, preserved 3 active rows, no repeat within hour | Complete |
| Targeted tests 27/27 · Full suite 130/130 · TS/ESLint/build | All exited 0; ESLint 2 pre-existing warnings only | Complete |
| Disposable PostgreSQL teardown | `pg_isready` exit 2; postmaster/listener/workspace absent | Complete |
| Migration file checksum | `B56248E7...` matches expected `b56248e7...` (case-insensitive hex) | Complete |
| Four historical migrations | Unchanged: `0_init` `7b08db50...`, `20261227000000_add_site_settings` `77a579f5...`, `20261227000001_enforce_site_settings_singleton` `4fe6814d...`, `20261227213000_hardening_public_objects` `a3ddfea6...` | Complete |
| Live catalog history (TASK 10D.2) | All 4 applied migrations finished, `rolled_back_at` null; local/live checksums matched exactly | Complete (historical target only) |

Source: PRD §27 and `docs/security/task-10d-3b/rollback-runbook.md` handoff.

## 2. Unresolved blockers (live access not yet authorized)

- **DIRECT_URL DNS unresolved.** `DATABASE_URL` (Session Pooler, 5432) is the only authorized path. No fallback to `DIRECT_URL`.
- **Strict TLS certificate-chain verification unresolved** (PRD §26.2 carryover). Must be performed independently for libpq, Prisma CLI, PrismaPg before any live connection.
- **Fresh protected backup not yet taken.** TASK 10D.2 backup was structurally validated but restoration untested and Storage object bytes are not backed up.
- **Owner approval not yet obtained** for any live connection, backup, migration, or post-check.
- **`RATE_LIMIT_HMAC_SECRET` not provisioned** on the live target.

No live database queries or mutations may run until the owner grants the exact approval in §8.

## 3. Live gates (execution plan)

Each gate is a distinct, owner-scoped approval. No gate depends on secrets being exposed to this session.

### Gate A — Prerequisites (local, no live access)

1. Record local baseline: git status, HEAD `4d5d5f8`, pending migration SHA-256 (verified above), working-tree inventory per handoff.
2. Confirm `tmp_repro.mjs` and all untracked/new files are preserved and excluded from any future commit.
3. Confirm no `.env` access, no secret printing, no dependency installs.
4. Owner names the single live target (project ref + pooler hostname) and designates the migration-execution window.

**Exit:** written target name, pooler hostname, port 5432, approval to proceed to Gate B.

### Gate B — Read-only live preflight (no mutations, no migration)

TLS identity first: fail closed if any check fails; never silently downgrade verification.

**B.1 Strict hostname + CA-chain verification (independently for each client)**

| Client | Check | Pass criterion |
|---|---|---|
| libpq | `pg_isready -h <pooler-host> -p 5432` with full certificate verification (`sslmode=verify-full`, `sslrootcert` pinned to Supabase CA bundle) | Server certificate verifies against pinned CA; hostname matches pooler hostname exactly |
| Prisma CLI | `prisma validate` + a dry `prisma migrate status` against `DATABASE_URL` with `sslmode=require` + `sslaccept=strict` + `sslcert=<pinned-Supabase-CA-path>` | Handshake completes; certificate chain validates to pinned Supabase CA; valid-but-unrelated CA rejected; no `sslmode=disable`/`allow`/`prefer` anywhere |
| PrismaPg | Client TLS config uses `rejectUnauthorized: true` with pinned `sslrootcert`/`ca`; no `rejectUnauthorized: false` | TLS handshake completes; certificate subject/SAN matches pooler hostname |

Hostname must match the pooler hostname exactly — no wildcard acceptance, no IP-address SAN substitution, no `DIRECT_URL`.

**B.2 Session Pooler port 5432 connectivity via `DATABASE_URL`**

- Read-only connection: `SELECT 1` / `pg_isready` only, `sslmode=verify-full`.
- Confirm connection succeeds over Session Pooler 5432 and fails closed without valid TLS.
- Record observed server version, session settings, and connection latency (informational only).

**B.3 Target identity, migration history, checksum**

- Confirm target identity matches owner-named target (database/project ref).
- Confirm `_prisma_migrations` history: exactly the four historical migrations, all `finished_at` populated, `rolled_back_at` null, in applied order.
- Confirm raw-byte SHA-256 of each applied migration file matches TASK 10D.2 records exactly.
- Confirm only `20261227220000_add_contact_rate_limit` is pending; its local SHA-256 matches `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f`.

**B.4 Catalog, privilege, and schema drift checks (read-only)**

- Owner `postgres`; RLS enabled, FORCE disabled on target table(s); no policies or column ACLs on `rate_limit_counters`; composite PK, expiry index, nonnegative `count` constraint present.
- Default ACL hardening retained: tables `{postgres=arwdDxtm/postgres, service_role=arwdDxtm/postgres}`, sequences `{postgres=rwU/postgres, service_role=rwU/postgres}`, functions `{postgres=X/postgres, service_role=X/postgres}`.
- Effective privileges: anon/authenticated 0/8 each (incl. MAINTAIN), postgres/service_role 8/8 each; actual SELECT denied for anon and authenticated.
- Schema drift: no unexpected tables, columns, indexes, or constraints beyond the four historical migrations and the pending migration's expected definition.

**Exit:** signed preflight report (pass/fail per check). Any fail = stop; remediate locally, re-run Gate B. No migration execution.

### Gate C — Fresh protected database backup + archive verification (COMPLETE)

**Backup details:**
- Backup path: `D:\Radit\myportfolio-backups\task-10d-3b\20261228-112841\backup-20261228-112841.custom`
- SHA-256 checksum: `AA9824546DD9532FC7E7B83CEDBB151CFCD825187BBD427B7C97EEBCBA4BFD33`
- File size: 42,917 bytes
- UTC creation timestamp: `2026-12-28T04:29:52.132Z`
- Tool versions: pg_dump 17.12, pg_restore 17.12, psql 17.12
- Format: PostgreSQL custom-format logical backup
- Schema scope: `public` only (no unrelated managed schemas, no Storage object bytes)
- TLS configuration: `PGSSLMODE=verify-full`, `PGSSLROOTCERT=<Supabase CA>`, `PGCONNECT_TIMEOUT=8`
- Target identity: `postgres` DB, user `postgres`, PG 17.6, Session Pooler port 5432
- Project identity: Project ref `ezwbsrtncpnvwluppnrq` in DATABASE_URL user

**Verification results:**
- pg_dump native exit code: PASS (exit 0)
- Nonempty archive: PASS (42,917 bytes)
- pg_restore --list native exit code: PASS (exit 0)
- TOC entries: PASS (124 entries)
- `_prisma_migrations` present: PASS
- All 16 public tables present: PASS
- Indexes, constraints, foreign keys: PASS
- Row security policies: PASS
- Default ACLs: PASS
- Restricted file permissions: PASS (current user Read only)

**Recovery limitations:**
- Archive listing and checksum verification are not proof of successful restoration — full restoration test remains out of scope for this phase.
- Storage object bytes are not covered by this backup.
- `DIRECT_URL` DNS unresolved — not used, not a fallback.

**Gate D carryover:** Gate C archive is locally readable, 42,917 bytes, and matches the recorded SHA-256. This proves neither freshness at execution time nor restorability. Native PostgreSQL and PrismaPg strict TLS passed. Prisma CLI certificate-chain verification passed. [Commit-pinned source qualification](gateb-report.md#9-gate-d-tls-implementation-qualification-source-only) confirms hostname validation is enabled in installed Prisma 7.9.0 engine `e922089b7d7502aff4249d5da3420f6fa55fc6ad` for `sslmode=require&sslaccept=strict&sslcert=<trusted-CA-path>`. No runtime mismatch test was performed. The CA augments system trust; it is not an exclusive pin. Confirm endpoint naming and trust policy before execution. This supersedes the older blocker snapshot above for Gate D.

### Gate D — Controlled execution attempt (stopped before live access)

At `2026-12-28T04:41:18Z`, local checks confirmed the expected branch, HEAD, Prisma version and engine, four historical hashes, and the pinned migration hash. Nothing was staged. Existing changes were preserved; `src/app/icon.png` was modified but was not listed in the prior handoff inventory. Owner confirmation is needed before proceeding.

The Gate C archive was readable, measured 42,917 bytes, and matched the SHA-256 above. `pg_restore --list` exited 0 and reported 124 TOC entries. The file ACL showed Read/Synchronize and FullControl entries for the same workstation account; it does not establish a read-only archive. No restore was tested. No evidence established that intervening writes had not invalidated the recovery point. Stop for separate approval to refresh the backup in a controlled window.

No live preflight, migration command, or execution confirmation ran. Migration exit code and live history result: not applicable. The approved target remains the named development Session Pooler; no connection was made. Gate E remains unauthorized.

### Gate D — COMPLETE (2026-12-28)

The owner confirmed all application and database writers were paused until the Gate D result was reported, and confirmed `src/app/icon.png` was intentional. The authorized migration was the only expected database write in that window. `src/app/icon.png`, `tmp_repro.mjs`, and all migration files were left untouched locally.

Read-only preflight against the approved development Session Pooler (`aws-0-ap-southeast-1.pooler.supabase.com:5432`, project `ezwbsrtncpnvwluppnrq`, PostgreSQL 17.6) confirmed the four matching completed migrations, expected 16 public tables and ACL baseline, and no conflicting rate-limit objects. Prisma status exited 1 and reported the intended migration pending. The authoritative CA fingerprint matched; native clients used `verify-full` and Prisma used the source-qualified strict TLS configuration.

- Fresh archive: `D:/Radit/myportfolio-backups/task-10d-3b/2026-12-28T04-47-53-208Z/backup.custom`, created `2026-12-28T04:47:54.145Z`, 42,917 bytes, SHA-256 `41ea03023cba9f356b5ab41d382d97df3a1c349e4d878b8599569c193c767647`.
- `pg_dump` and `pg_restore --list` both exited 0. The archive was readable and listed all 16 public tables and their data entries, including `_prisma_migrations`. Directory and file ACLs granted FullControl only to the workstation owner; the file has the Windows read-only attribute, not immutable protection. Restoration was not tested; Storage object bytes are excluded.
- Pinned Prisma 7.9.0 `migrate deploy` ran once from `2026-12-28T04:47:59.208Z` to `2026-12-28T04:48:02.854Z`; native exit 0, no timeout. Minimum read-only confirmation found exactly five completed migrations with matching checksums and no rollback markers. The pinned migration's `finished_at` was populated, `rolled_back_at` was null, and `public.rate_limit_counters` existed.

Gate E comprehensive verification remains unauthorized and was not run.

### Gate D — Proposed execution strategy (historical)

**Recommend A: standard `prisma migrate deploy`, only after strict TLS is independently proven.** This is Prisma's supported production path and lets Prisma manage migration history. The unchanged SQL has its own `BEGIN`/`COMMIT`, a 5 s SQL lock timeout and a 30 s statement timeout. Application Prisma transaction settings do not govern this CLI. SQL and history finalization are not guaranteed to commit together. A disconnect can leave the commit outcome unknown. No additional infrastructure or paid service is needed if the pinned CLI can be qualified on the approved host. Use the approved `postgres` migration role; never grant extra privileges to bypass a failure.

**B: native PostgreSQL execution, then Prisma reconciliation — not a TLS workaround.** Prisma documents `prisma migrate resolve --applied 20261227220000_add_contact_rate_limit` for reconciling a verified manual hotfix that matches the migration. Native `psql -X -w -v ON_ERROR_STOP=1 -f <pinned-migration-file>` can enforce `verify-full` with the approved CA and use the file's transaction without adding another wrapper. But `migrate resolve` still connects through the Prisma CLI and must independently satisfy the same endpoint naming and trust policy; it does not use libpq TLS. SQL commit and history reconciliation are separate operations. If SQL commits and reconciliation fails, freeze deploys, inspect schema and history, and do not replay SQL. Reconcile only after exact catalog/checksum verification and separate approval over proven strict TLS. Both steps require approved credentials with DDL and history permissions respectively. No new infrastructure, but more operator steps and a schema/history gap. Native SQL alone is not equivalent to Prisma deployment. Never edit `_prisma_migrations` manually.

**C: use A on an existing trusted runner only if needed.** Prefer an owner-controlled Linux/WSL host or trusted runner already available. This keeps the supported Prisma workflow, transaction boundaries, checksums and recovery rules from A. A new OS does not prove strict TLS. Qualify the exact pinned CLI/engine, configuration, CA and hostname behavior there before use. Confirm authorized network egress, secret handling, migration-role access and raw-byte identity after transfer. This adds runner trust and setup work, not a reason to buy infrastructure. If no approved runner passes, stop. Do not repeat Windows trust-store experiments.

Prisma references: [production deployment](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production), [failed migrations and hotfix reconciliation](https://www.prisma.io/docs/orm/prisma-migrate/workflows/patching-and-hotfixing).

**Proposed sequence — future approvals required:**

1. Confirm the owner-approved project ref `ezwbsrtncpnvwluppnrq`, `postgres` database and Session Pooler `aws-0-ap-southeast-1.pooler.supabase.com:5432` via `DATABASE_URL` only. No `DIRECT_URL`, insecure fallback, or secret logging. Qualify the exact Prisma CLI/engine and effective datasource on the chosen runner with independent evidence: correct CA/name succeeds, a valid unrelated CA fails, and a trusted certificate for the wrong hostname fails at TLS verification. Use a separately approved controlled fixture for negative controls; never send live credentials to it. An encrypted session, a successful libpq/PrismaPg check, or the `sslmode` label alone is not CLI evidence. Every live client must verify both chain and approved endpoint name; confirm the certificate naming policy against the pooler's reported wildcard before approval. If the policy forbids wildcard matching and there is no acceptable exact SAN, stop.
2. In the approved window, freeze competing migrations and schema changes. Rehash all five SQL files against the Gate B inventory. With read-only approval and strict TLS, confirm target identity, four finished non-rolled-back history rows with matching checksums, exactly the pinned migration pending, no conflicting rate-limit objects, and no relevant drift against the approved baseline. Compare public catalog, ownership, RLS, policies, ACLs and constraints; `migrate deploy` does not detect schema drift. Keep `tmp_repro.mjs` untouched and out of future commits.
3. Before execution, confirm Gate C archive scope, readability, checksum, and timestamp against the owner's approved recovery point and acceptable data loss. Check whether intervening writes or schema changes make it stale. If freshness cannot be established, stop for separate backup approval. Recheck drift after any replacement backup or material delay. Owner must accept that restore is untested and Storage object bytes are excluded, or separately authorize additional recovery proof.
4. With explicit Gate D approval for the selected runner, window, target and full SHA-256 in the header, run the pinned local `prisma migrate deploy` once with the qualified datasource. Prisma applies all pending migrations, so stop unless inventory proves exactly one is pending. Capture redacted output and exit status. Do not alter any migration bytes.
5. On error, timeout, disconnect, or unexpected output, stop and hold competing deploys. With read-only approval, inspect actual catalog and Prisma history before deciding whether SQL committed. Do not retry blindly. Follow `rollback-runbook.md`: if pre-migration state is confirmed or restored and a failed history row exists, `migrate resolve --rolled-back 20261227220000_add_contact_rate_limit` requires separate recovery approval and proven strict CLI TLS. If SQL committed but history is incomplete, verify exact schema and checksum before requesting supported reconciliation. If successfully applied, retain history and use a separately reviewed forward migration if reversal is needed. Do not run `rollback.sql` or restore the archive without separate owner approval.
6. Under separate Gate E approval, use strict TLS for read-only `verification_queries.sql` and supplementary history, drift, default ACL and role checks. Require five finished, non-rolled-back rows with matching raw-byte checksums and only the intended catalog delta: `postgres` ownership, RLS on/FORCE off, no policies or column ACLs, composite PK, expiry index and nonnegative check. Confirm default ACLs unchanged, privileges 0/8 for `anon`/`authenticated` and 8/8 for `postgres`/`service_role`, and SELECT denied for both unprivileged roles. Stop on mismatch. No live quota tests or deployment.

**Owner decisions:** approve the proposed strategy and TLS qualification scope first. Separately authorize fresh read-only checks, any backup refresh, Gate D execution and Gate E verification. Recovery actions need their own approval. Owner provisions `RATE_LIMIT_HMAC_SECRET` separately before application rollout; it is not a migration credential. No live gate is authorized by this proposal.

### Gate E — COMPLETE (read-only)

At `2026-12-28T04:51:21.716Z`, portable `psql` 17.12 exited 0 against the approved development Session Pooler (server 17.6). The recorded CA fingerprint matched; the bounded transaction used `verify-full` and `BEGIN READ ONLY`. The first local invocation failed JavaScript parsing before opening any connection.

- Exactly five expected history entries; all finished, none rolled back, all stored checksums match local raw bytes and the recorded pins.
- `rate_limit_counters`: owner `postgres`; four expected NOT NULL columns with only `count` defaulting to `0`; validated composite PK and nonnegative check; valid, ready expiry and PK indexes; zero rows.
- All 17 expected public tables are owned by `postgres`, with RLS enabled and FORCE disabled. All 544 effective privilege checks passed: anon/authenticated 0/8 and postgres/service_role 8/8 per table. The six default ACL entries matched baseline; zero public policies and zero explicit column ACLs.
- `storage.objects` retains RLS without FORCE and only the expected public portfolio SELECT policy. The removed INSERT policy did not return. `certificates`, `cv`, and `portfolio` are the three public buckets; limits and MIME allowlists remain null.

TASK 10D.3B is conditionally complete. Production HMAC provisioning, live contact and abuse tests, and deployment remain pending. Actual UTC boundary crossing and backup restoration were not tested. Storage object bytes are excluded from the backup; `DIRECT_URL` DNS is unresolved; Prisma CLI hostname validation is source-qualified without a runtime mismatch test. TASK 10D.3C was not started.

### Gate E — Original verification checklist

Repeat Gate B.3–B.4 checks on the migrated target:
- Migration history includes the pending migration as finished, not rolled back.
- Raw-byte checksum of applied migration matches local file exactly.
- `rate_limit_counters` catalog state: owner `postgres`, RLS on/FORCE off, no policies/column ACLs, composite PK, expiry index, nonnegative check, default ACLs, effective privileges 0/8 / 8/8, SELECT denied for anon/authenticated.
- No schema drift beyond expected migration additions.

**Exit:** post-migration verification report. Live quota tests, recovery mutations, deployment, and application rollout are explicitly out of scope.

## 4. Recovery authority, limitations, and failure handling

- **Recovery authority:** Owner only. Restoration from the Gate C backup requires separate owner approval; backup verification in this phase does not prove restorability and does not cover Storage object bytes.
- **Limitations:** isolated backup restoration and migration replay untested (PRD §26.2/§26.11 carryover); Storage object bytes not backed up; `DIRECT_URL` DNS unresolved; actual UTC hour/midnight crossings not exercised.
- **Failure handling:** on any Gate B–E failure, stop, record the failure, and require owner re-approval before retry. Failed migration: inspect Prisma history and actual catalog state first; use `prisma migrate resolve --rolled-back` only for a failed migration (never a successfully applied one); never manually edit `_prisma_migrations`. Rollback SQL (`docs/security/task-10d-3b/rollback.sql`) is a review artifact for the intended table + dependents, not a second live operation.

## 5. `RATE_LIMIT_HMAC_SECRET` provisioning

- Provisioned by the owner as a separate owner-only server secret on the live target/runtime environment.
- Not printed, not logged, not transferred through this session, not committed.
- Server-only HMAC client keys; Vercel-only proxy trust with shared unknown fallback (per handoff architecture).

## 6. Approval boundaries

| Phase | Allowed | Owner approval required |
|---|---|---|
| Read-only live preflight (Gate B) | TLS verification, connectivity, read-only catalog/history/privilege/drift checks | Approval to connect read-only to one named target via `DATABASE_URL` port 5432 |
| Backup (Gate C) | Fresh protected backup + archive inspection | Approval to take and store the backup |
| Migration execution (Gate D) | Apply exactly one pinned migration on one named target | Approval to execute the migration (named target + pinned SHA-256) |
| Post-migration verification (Gate E) | Read-only checks only | Approval for read-only post-checks |

**Not approved under any phase:** live quota tests, recovery mutations, `migrate resolve` on applied migrations, dependency installs, `.env` access, historical migration changes, deployment, application rollout, `DIRECT_URL` use, insecure TLS, or silent verification downgrade.

## 7. Exact approval required to enter the live phase

> Owner approval requested for TASK 10D.3B.2C live migration readiness:
>
> 1. Authorize any remaining TLS qualification and fresh read-only pre-migration checks in the proposed Gate D sequence. Require pinned CA-chain and hostname verification independently for every client used; `DIRECT_URL` is not a fallback.
> 2. Confirm the Gate C archive meets the recovery-point requirement, or separately authorize a protected backup refresh and archive verification.
> 3. Authorize execution of exactly one migration — `20261227220000_add_contact_rate_limit`, raw-byte SHA-256 `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f` — on that single named target (Gate D), with fail-closed handling per the rollback runbook.
> 4. Authorize read-only post-migration verification (Gate E): migration history, checksum, catalog, privileges, and schema drift only.
> 5. Owner to provision `RATE_LIMIT_HMAC_SECRET` separately as an owner-only server secret (not shared with this session).
>
> No live quota tests, recovery mutations, deployment, or application rollout are approved under this gate. Stop at any failure and require re-approval.

**Pending after approval:** Gate B–E execution and owner sign-off of each gate report; then TASK 10E (live authenticated non-admin checks, token rotation, live logout failure handling, remaining release verification).