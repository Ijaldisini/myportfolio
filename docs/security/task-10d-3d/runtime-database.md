# Runtime database configuration and qualification

## Before restarting local development

- Give the app a runtime `DATABASE_URL` with the approved database DNS hostname. Percent-encode URL credentials. Remove all query parameters except an optional single `application_name`. Do not copy Prisma CLI SSL arguments into the runtime URL.
- Set server-only `DATABASE_CA_CERT` to the endpoint's trusted CA certificate from Supabase. Use one PEM certificate with actual newlines or literal `\n` separators. Do not use a file path, private key, or server leaf certificate. Supply the same form to Vercel Production after owner approval; keep it out of the browser bundle and logs.
- For disposable fixtures only, set `DATABASE_ALLOW_PLAINTEXT_LOOPBACK=1` under `NODE_ENV=test` or `development` and leave `DATABASE_CA_CERT` unset. Only literal `127.0.0.1` and `[::1]` are permitted. Production cannot use this exception. Remote development still requires strict TLS.
- For an isolated production build, use a physical dependency copy, no real environment files, a dummy DNS URL under `.test`, the synthetic test CA, and the existing outbound TCP guard. Do not opt in to plaintext.

## Runtime versus migrations

The app passes structured configuration to the adapter, with explicit CA trust, certificate verification, and Node's default hostname check. The adapter owns and reuses its pool; there is no per-request disconnect. Defaults for qualification: one connection, a 2,000 ms connection/acquisition timeout, and 10,000 ms idle eviction. One connection means per pool, not per deployment. Allow headroom for active instances, route bundles and overlapping releases. Contact still has a separate 2,000 ms transaction acquisition budget and a 5,000 ms execution budget; test saturation rather than treating those limits as additive guarantees.

The shared transaction pooler (6543) passed the owner’s basic strict-TLS runtime check. Hosted configuration and TASK 10E functional QA remain pending. The owner runs Prisma CLI separately using `DATABASE_URL` pointed at the qualified session pooler (5432) with its existing strict CLI TLS settings and runner-local CA path. `DIRECT_URL` remains unused; unresolved DNS is not a fallback. No migration runs during build or Preview.

## Owner connectivity check

Before approving port 6543 for runtime, authorize and run a basic read-only `SELECT 1` through the app's Node.js 22 / PrismaPg runtime with the candidate URL and trusted CA. Do not log credentials. A successful check confirms basic connectivity, not app compatibility under load. If it fails, investigate and explicitly approve an endpoint before deployment; do not silently switch ports or weaken TLS. Verify normal app and contact flows in TASK 10E. Advanced TLS integration tests, stress testing and a dedicated least-privilege runtime role are backlog items, not launch gates.

## Local verification

Initial behavioral RED: 28/31 failed as expected; GREEN: 43/43 focused and 170/170 full. TypeScript and ESLint exited 0 with two existing React Hook Form warnings. CRLF-aware whitespace checks passed and all five raw migration checksums matched. The first isolated Webpack invocation exited 1 before Next.js started because Node misparsed the Windows TCP-guard preload path. Quoting the forward-slash path fixed startup without removing the guard: exit 0, 37/37 static pages.

Final review RED: 8/39 failed as expected. Runtime now rejects empty URL identity fields, decodes the database name once (including escaped reserved characters), and rejects expired or not-yet-valid CA certificates. Focused GREEN: 51/51; full suite: 178/178; TypeScript and ESLint exited 0; the two existing React Hook Form warnings remain. The post-review guarded Webpack build exited 0 and generated 37/37 static pages. The synthetic CA private key was already deleted; the repository fixture contains only the certificate.

The installed JS driver uses explicit host, identity, port, TLS settings, and negotiation mode rather than ambient pg defaults. Explicit trust and `rejectUnauthorized: true` also take precedence over Node's default trust and verification settings. Do not override the driver with `NODE_PG_FORCE_NATIVE` or inject runtime preload code. Local CA checks validate format, CA status, and dates, not whether the CA currently signs the remote endpoint. Mocked tests do not qualify the remote CA chain, hostname rejection, transaction pooler, or hosted connection budgets.
