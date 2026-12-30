# Owner recovery runbook

## Schedule and protection

Back up within 24 hours of mutable content changes and before consequential changes. This recovery point objective requires an owner-operated routine; it is not automatic. Retain at least two verified generations. Keep credentials, records, object names, manifests and archives outside Git. Owner-only permissions do not encrypt files or protect against disk failure. An encrypted offline copy on separate media is pending.

## Create a paired backup

1. Confirm project identity, disk space and uncached egress headroom including retries. Pause all database and Storage writers, including CMS, uploads, contact counters, jobs and other clients. Keep them paused until the owner releases the freeze.
2. Create a unique timestamped directory outside the repository. Verify owner-only access before writing. Use process-local credentials without logging them. For PostgreSQL 17 tooling use the qualified session pooler on port 5432, `PGSSLMODE=verify-full`, `PGSSLROOTCERT` pointing to the trusted Supabase CA, and bounded timeouts. Never fall back to insecure TLS.
3. Capture read-only source counts, fingerprints, migration checksums, roles, extensions, schema and security metadata. Record managed configuration separately. Use `pg_dump -Fc -n public -f backup.custom` with ownership and ACLs intact. Require exit zero, nonempty output and successful `pg_restore --list`. Check table definitions and data entries, migration history, counters, constraints, indexes, RLS and default grants. Record size, timestamp, SHA-256 and TOC lines matching `^\d+;`.
4. Use verified HTTPS and a private read-only workflow for Storage listing and downloads. Recursively paginate each bucket in stable key order. Include legacy and unreferenced files. Preserve exact bucket/key mappings in a private manifest. Use SHA-256 of the UTF-8 bucket/key string as a collision-checked local filename, never a raw path. Download without overwriting, with bounded timeouts and retries. Verify sizes and SHA-256; record content types and available versions.
5. Reconcile managed references against the project host and inventory. Do not fetch external URLs or delete orphans. Repeat inventory and database comparisons, verify local hashes and permissions, then record the paired recovery point. Stop on unexplained changes or missing objects. Protect incomplete output, close sessions and clear credentials. The freeze and repeat checks do not provide atomic cross-service consistency.

## Compare and restore locally

Use `TimeZone = UTC`, UTF-8, `DateStyle = ISO, MDY`, `IntervalStyle = postgres`, `extra_float_digits = 1` and `bytea_output = hex`. Compare counts and fingerprints per table by name. Hash UTF-8 `to_jsonb(r)::text` per row with SHA-256. Concatenate lowercase hexadecimal hashes without separators in JSONB text order under `COLLATE "C"`, then SHA-256 hash the UTF-8 result. Preserve JSON nulls; hash the empty string for empty tables.

1. Verify archive and manifest hashes. Create an owner-only disposable PostgreSQL 17 instance outside the backup and repository. Use literal loopback, a unique high port, SCRAM and disposable credentials. Verify server identity, directory, port and database before restoring. Prepare required roles and supported extensions; document substitutions.
2. Restore into an empty local target with `pg_restore --single-transaction --exit-on-error`, preserving ownership and grants. Never overwrite the active project during a drill. Do not replay migrations or seed. Stop on errors or mismatches and preserve sanitized evidence.
3. Compare counts, fingerprints, migration checksums, constraints, indexes, sequences, counters, ownership, RLS, policies and effective and default grants. Test direct read denial for local anonymous and authenticated equivalents. Reconstruct objects separately using the manifest. Verify every mapping, size, hash, total and managed reference.
4. Record timings and differences. Stop PostgreSQL, verify process exit and listener removal, clear credentials and delete only disposable recovery directories. Preserve protected evidence and originals.

## Verified recovery point

PR.3B: `D:\Radit\myportfolio-backups\production\20261230T0705515379093Z`, 2026-12-30 07:07:49 UTC. Owner-only permissions and writer freeze verified. Strict TLS on 5432, archive listing and before/after source checks passed. `backup.custom`: 45,134 bytes, 123 numbered TOC entries, 17 tables, five completed migrations. SHA-256: `c4fd8c9d3adf3a4a723c2d7502cb6c20e5a7408c6c8420fa006e5fa0b5710b02`.

| Bucket | Objects | Bytes |
|---|---:|---:|
| portfolio | 21 | 13,576,386 |
| certificates | 3 | 3,321,962 |
| cv | 2 | 484,350 |
| Total | 26 | 17,382,698 |

Nine managed references resolved; 17 unreferenced objects retained. Zero missing, inaccessible or changed objects.

PR.3C: Initial restore exited 0 but aggregate fingerprints differed. Diagnostics reproduced timezone-dependent JSONB serialization: Asia/Bangkok and Asia/Jakarta matched 15/17, differing on `_prisma_migrations` and `rate_limit_counters`. Explicit UTC reproduced 17/17 original fingerprints without data changes. All row counts matched. Original source timezone was not recorded.

The diagnostic restore exited 0. Five migration checksums, 17 tables, 17 primary keys, six foreign keys, 39 indexes, 56 relation metadata entries and six default ACLs verified. All 34 direct SELECT attempts were denied for local anon and authenticated equivalents. Managed roles were represented by non-login roles, with BYPASSRLS only for service_role. All 26 objects reconstructed, nine restored references resolved and 17 unreferenced objects preserved.

Measured seconds: restore 0.618, diagnostics 1.066, database verification 8.102, object reconstruction 0.598. Total including setup and cleanup: 83.616. Shutdown and cleanup verified. This met the four-hour local target.

## Hosted recovery boundary

Hosted service recovery target: one business day, unverified. Obtain separate owner authorization before any hosted restoration. Use an isolated replacement target. Reconstruct Auth identities and admin mappings, session handling, managed roles, Data API exposure, poolers, bucket settings and policies separately. The public archive excludes Auth identities, sessions and managed services. Hosted object upload and verification remain untested. Validate access and references before separately authorized cutover.
