# Verification Runbook — TASK 10D.2E (final closeout stage)

## Migration command (Windows PowerShell)
```powershell
$env:DATABASE_URL = "<session pooler connection string>"
.\node_modules\.bin\prisma.cmd migrate deploy
```
No Linux inline env syntax. Credentials via environment only. Do not run `migrate resolve` or redeploy migrations.

## Authority note
- `storage.objects` owner is `supabase_storage_admin`; `postgres` is not superuser and not a member of that role. Execution authority is NOT established. If unauthorized, use a separately approved Dashboard SQL Editor session (run as storage owner/superuser). No owner/grantor parity is assumed.

## Owner-executed evidence accepted (do not repeat)
- Dashboard: `Allow upload portfolio` storage policy removed (successful deletion notification). `Allow read portfolio` SELECT policy retained. portfolio, certificates, cv buckets remain public. No other storage policy changes authorized.
- Live catalog verification (read-only Dashboard queries): 16 public tables, RLS enabled 16, FORCE RLS 0, anon effective table privileges 0/128, authenticated 0/128, postgres 128/128, service_role 128/128, explicit column ACLs 0.
- storage.objects RLS enabled, FORCE disabled. Only policy: `Allow read portfolio` (PERMISSIVE, SELECT, roles public, USING bucket_id='portfolio', WITH CHECK null). `Allow upload portfolio` absent. No storage write policies. certificates/cv/portfolio buckets public, null file_size_limit, null allowed_mime_types.
- Postgres public default ACLs: Sequences `{postgres=rwU/postgres,service_role=rwU/postgres}`, Functions `{postgres=X/postgres,service_role=X/postgres}`, Tables `{postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}`. supabase_admin default ACL entries unchanged, outside approved remediation scope.
- All four migrations: `finished_at` populated, `rolled_back_at` null.
- Local migration SHA-256 checksums match live Prisma checksums exactly (see migration checksum table below); no line-ending discrepancy.

## Migration checksum table (verified)
| Migration | Live Prisma checksum | Local SHA-256 | Match |
|---|---|---|---|
| 0_init | 7b08db50c7a2341b213b536181fc44b2deace9adcb2a441fd64df85c747e03db | 7b08db50c7a2341b213b536181fc44b2deace9adcb2a441fd64df85c747e03db | yes |
| 20261227000000_add_site_settings | 77a579f5f6efdef83d7fcf31d49a65c7b5155a05d2fbe9afb7691fb3e7291bf2 | 77a579f5f6efdef83d7fcf31d49a65c7b5155a05d2fbe9afb7691fb3e7291bf2 | yes |
| 20261227000001_enforce_site_settings_singleton | 4fe6814d019584c3261aad95cd7b6830aefa76908b0c94b902836a70379f7aa9 | 4fe6814d019584c3261aad95cd7b6830aefa76908b0c94b902836a70379f7aa9 | yes |
| 20261227213000_hardening_public_objects | a3ddfea64fd661a5e706ac9eb64e9948fc16fd5b35c5827b0c8b98621af890de | a3ddfea64fd661a5e706ac9eb64e9948fc16fd5b35c5827b0c8b98621af890de | yes |

Checksums computed on raw file bytes via SHA-256; Prisma checksums use raw file bytes, so no line-ending conversion required. Do not modify any applied migration.

## storage-forward.sql — HISTORICAL, MUST NOT EXECUTE
`docs/security/task-10d-2d/storage-forward.sql` is historical remediation SQL. It must not be executed again. The owner already removed `Allow upload portfolio` via Dashboard; no storage-forward execution is required or authorized.

## Execution sequence (completed)
1. Preflight (read-only): drift check vs metadata snapshots; confirm 16 tables, owners, RLS off, policy definitions, buckets public=true, migration history clean. — DONE
2. Apply migration: `prisma migrate deploy` (Block A). — DONE (applied, uncommitted in git)
3. Verify inside transaction/catalog: RLS on, FORCE unchanged, anon/authenticated lack all 8 table privileges, postgres/service_role retain them, default ACL entries updated. — DONE (at apply time + owner live verification)
4. Apply storage forward (Block C). — SKIPPED (not authorized; storage policy removed via Dashboard instead)
5. Post-commit verification: Prisma/admin/CMS smoke, public image/cert/CV downloads, anon/authenticated denial, storage upload authorization. — COMPLETED (live public reads and anonymous denial verified by agent; authorized CMS write, image upload, PDF/CV upload, public download, and disposable cleanup verified by owner-reported live browser QA 6/6).
6. Data API unchanged. — DONE (unchanged)

## Automated regression results
- 8 test files: 103/103 pass, 0 fail (auth 20, cv-security 16, input-security 14, public-api 9, server-config 12, task-10d-env 19, task-10d-headers 1, task-10d 12).
- `npm run lint` (eslint): 0 errors; 2 pre-existing React Compiler `useForm watch` warnings, unrelated.
- `npx tsc --noEmit`: exit 0, clean.
- `npm run build` (`next build --webpack`): exit 0; 37/37 static pages generated.

## Manual QA results
- Owner completed 16/16 manual public-page, CMS-read, login/logout, and download checks.
- Owner completed 6/6 final authorized manual QA checks (CMS write/persistence/restoration, image upload, PDF/CV upload, public CV visibility/download, disposable CV deletion, disposable image cleanup).
- Combined manual QA: 22/22 passed.

## Controlled mutation QA results (executed, owner-approved)

### PASS
- Server reachability: localhost:3000 returns 200, Next.js app serving.
- GET /api/cv (public read): 200, returns CV metadata with public storage URLs.
- Public CV PDF download (existing object): 200, public download compatibility confirmed.
- POST /api/upload (anonymous, no auth): 401 Unauthorized — reject before controller.
- POST /api/cv (anonymous, no auth): 401 Unauthorized — reject before controller.
- Direct anon storage upload — portfolio bucket: 403, RLS violation "new row violates row-level security policy".
- Direct anon storage upload — certificates bucket: 403, RLS violation.
- Direct anon storage upload — cv bucket: 403, RLS violation.
- No storage objects created by anonymous upload attempts (all rejected); no cleanup required.

### RESOLVED VIA OWNER-REPORTED LIVE BROWSER QA (6/6 passed)

Owner completed final authorized manual QA successfully. Results accepted as owner-reported live browser evidence (not independently executed automated tests or authoritative catalog queries).

- QA-1 Authorized CMS write (reversible settings fixture): PASS — owner-confirmed CMS Settings write, persistence, and restoration. 200 response, settings persisted and restored to original values.
- QA-2 Authorized image upload via POST /api/upload: PASS — owner-confirmed authorized image upload. 200 response, image stored in portfolio bucket, public URL returned.
- QA-3 Authorized PDF/CV upload via POST /api/cv: PASS — owner-confirmed authorized PDF/CV upload. 200 response, CV record created with public storage URL.
- QA-4 Public CV visibility and download: PASS — owner-confirmed public CV visibility and download (200, content-type application/pdf).
- QA-5 Disposable CV deletion: PASS — owner-confirmed disposable CV deletion via DELETE /api/cv/<id>. 200 response, CV record removed, storage object removed.
- QA-6 Disposable image cleanup: PASS — owner-confirmed disposable image cleanup via authorized portfolio bucket removal. Image object removed.

Combined manual QA: 22/22 passed (previous 16/16 plus final 6/6).

### Fixture cleanup (owner-confirmed)
- Disposable CV row and storage object removed (owner-confirmed).
- Disposable image object removed from portfolio bucket (owner-confirmed).
- No residual disposable fixtures remain (owner-confirmed).
- Fixture absence not independently verified by database or storage catalog queries.

### STILL BLOCKED / UNVERIFIED
- QA-7 Direct authenticated non-admin Storage upload: BLOCKED — no authorized non-admin test session available.
- Live authenticated untrusted-origin upload rejection: UNVERIFIED — not tested with live authenticated session.
- Independent fixture absence verification: NOT PERFORMED — cleanup confirmed by owner, not by catalog query.

## storage-forward.sql — HISTORICAL, MUST NOT EXECUTE
`docs/security/task-10d-2d/storage-forward.sql` is historical remediation SQL. It must not be executed again. The owner already removed `Allow upload portfolio` via Dashboard; no storage-forward execution is required or authorized.

## Failure handling
- Failure before COMMIT: transaction aborts, no partial change.
- Failure after COMMIT: evaluate and apply only approved rollback (B or D), separate owner approval required.
- Failed verification: stop further implementation; do not auto-reopen unsafe permissions.

## Verification outside transaction
App behavior, HTTP downloads, auth flows, and storage uploads require committed changes and separate connections.

## Limitations
- Isolated restore and migration replay untested.
- Storage file bytes not backed up.
- Strict TLS certificate-chain issue unresolved; no live DB connection from this session.
- DIRECT_URL DNS unresolved; Prisma config uses DATABASE_URL (session pooler).
- Residual default exposure remains (schema USAGE, built-in PUBLIC EXECUTE/USAGE).
- _prisma_migrations RLS depends on migration role bypassing RLS.
- Data API remains enabled and unchanged.
- Bucket-level size and MIME restrictions unchanged (null file_size_limit, null allowed_mime_types).
- `deleteObject` in storage.repository.ts is hardcoded to the `certificates` bucket; portfolio-bucket image cleanup requires direct authorized storage removal.
- Earlier execution skipped some requested preflight corrections.
- Do not claim complete security or unconditional production readiness.