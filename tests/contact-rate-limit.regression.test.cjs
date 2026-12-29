/* eslint-disable @typescript-eslint/no-require-imports -- Test-only dependency mocks. */
process.env.NEXT_PUBLIC_SITE_URL = 'https://example.test';
process.env.VERCEL = '1';
process.env.RESEND_API_KEY = 'fixture';
process.env.CONTACT_RECEIVER_EMAIL = 'to@example.test';
process.env.CONTACT_FROM_EMAIL = 'from@example.test';
process.env.RATE_LIMIT_HMAC_SECRET = 'x'.repeat(32);

const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const migrationDir = join(__dirname, '../prisma/migrations/20261227220000_add_contact_rate_limit');
const securityDir = join(__dirname, '../docs/security/task-10d-3b');

test('migration and review scripts cover PostgreSQL 17 privileges and safe rollback order', () => {
  const migration = readFileSync(join(migrationDir, 'migration.sql'), 'utf8');
  assert.match(migration, /DECLARE\s+r RECORD;/i);
  assert.equal((migration.match(/'MAINTAIN'/g) || []).length, 2);
  const rollback = readFileSync(join(securityDir, 'rollback.sql'), 'utf8');
  assert.doesNotMatch(rollback, /REVOKE|DROP POLICY/i);
  const verification = readFileSync(join(securityDir, 'verification_queries.sql'), 'utf8');
  assert.equal((verification.match(/has_table_privilege\(v\.rolname/g) || []).length, 8);
  assert.match(verification, /'MAINTAIN'/);
});

const ROUTE_PATH = '../src/app/api/contact/route.ts';
const CLIENT_IP_PATH = '../src/lib/client-ip.ts';

function setProxyEnv(trusted) {
  process.env.VERCEL = trusted ? '1' : '';
  delete process.env.VERCEL_ENV;
  delete require.cache[require.resolve(CLIENT_IP_PATH)];
}

function validBody() {
  return JSON.stringify({ name: 'Ada', email: 'ada@example.test', message: 'hello' });
}

let POST;

function submit(headers = {}) {
  return POST(new Request('https://example.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: validBody(),
  }));
}

function buildPrismaMock(state) {
  const counters = state.counters || new Map();
  state.counters = counters;

  const tx = {
    $executeRaw: async (sql, ...params) => {
      if (state.dbError) throw new Error('simulated database failure');
      const s = String(sql);
      if (/SET LOCAL/i.test(s)) return 0;
      if (/SELECT pg_advisory_xact_lock/i.test(s)) {
        assert.equal(sql.join('$1').trim(), 'SELECT pg_advisory_xact_lock($1::bigint)');
        state.locked = true;
        return 1;
      }
      if (/DELETE FROM/i.test(s)) {
        assert.equal(s.trim().replace(/\s+/g, ' '),
          'WITH expired AS ( SELECT key, window_start FROM public.rate_limit_counters WHERE expires_at <= statement_timestamp() ORDER BY expires_at, key, window_start LIMIT 100 FOR UPDATE SKIP LOCKED ) DELETE FROM public.rate_limit_counters AS counters USING expired WHERE (counters.key, counters.window_start) = (expired.key, expired.window_start)');
        assert.equal(params.length, 0);
        state.cleanupCalls = (state.cleanupCalls || 0) + 1;
        return 0;
      }
      if (s.includes('ON CONFLICT')) {
        state.increments = (state.increments || 0) + 1;
        if (state.increments === state.failIncrement) throw new Error('simulated increment failure');
        const key = String(params[0]);
        const window = String(params[1]);
        const mapKey = `${key}|${window}`;
        const row = counters.get(mapKey);
        if (!row) {
          counters.set(mapKey, { count: 0, expiresAt: String(params[2] ?? '') });
        }
        counters.get(mapKey).count += 1;
        return 1;
      }
      return 0;
    },
    $queryRaw: async (sql, ...params) => {
      if (state.dbError) throw new Error('simulated database failure');
      const s = String(sql);
      if (/SELECT pg_advisory_xact_lock/i.test(s)) return [];
      if (s.includes('extract(epoch FROM clock_timestamp())')) {
        assert.equal(state.locked, true);
        if (state.nowMissing) return [];
        if (state.nowMalformed) return [{ now: 'not-a-date' }];
        return [{ now: state.nowValue?.getTime() ?? Date.now() }];
      }
      if (s.includes('FOR UPDATE')) {
        const key = String(params[0]);
        const window = String(params[1]);
        const mapKey = `${key}|${window}`;
        const row = counters.get(mapKey);
        return [{ count: row ? row.count : 0 }];
      }
      return [{ count: 0 }];
    },
  };

  return {
    prisma: {
      $transaction: async (fn, options) => {
        assert.deepEqual(options, { isolationLevel: 'ReadCommitted', maxWait: 2000, timeout: 5000 });
        const run = (state.queue || Promise.resolve()).then(async () => {
          const before = structuredClone(counters);
          state.locked = false;
          try {
            return await fn(tx);
          } catch (error) {
            counters.clear();
            for (const [key, row] of before) counters.set(key, row);
            throw error;
          }
        });
        state.queue = run.catch(() => {});
        return run;
      },
      $executeRaw: tx.$executeRaw,
    },
    tx,
    counters,
  };
}

function loadRoute(state) {
  const originalLoad = Module._load;
  const mock = buildPrismaMock(state);
  Module._load = function (id, ...args) {
    if (id === '@/lib/prisma/client') {
      return { prisma: mock.prisma };
    }
    if (id === 'resend') {
      return {
        Resend: class {
          constructor() {
            this.emails = {
              send: async () => {
                state.resendSendCalls = (state.resendSendCalls || 0) + 1;
                if (state.resendError) return { error: new Error('simulated delivery failure') };
                return { data: { id: 'mock-message' } };
              },
            };
          }
        },
      };
    }
    return originalLoad.call(this, id, ...args);
  };

  delete require.cache[require.resolve(ROUTE_PATH)];
  try { delete require.cache['@/lib/prisma/client']; } catch {}
  try { delete require.cache[require.resolve('../src/services/rate-limiter.service.ts')]; } catch {}
  try { delete require.cache[require.resolve(CLIENT_IP_PATH)]; } catch {}
  const mod = require(ROUTE_PATH);
  Module._load = originalLoad;
  return { ...mod, mock, counters: mock.counters };
}

function clearCounters(state) {
  state.counters.clear();
  state.queue = Promise.resolve();
  state.resendSendCalls = 0;
}

const baseNow = new Date(Date.UTC(2026, 11, 27, 10, 0, 0));

test('per-IP hourly limit: five allowed, sixth rejected with Retry-After', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200, `request ${i + 1} allowed`);
  }
  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 429);
  const retryAfter = Number(res.headers.get('Retry-After'));
  assert.ok(Number.isFinite(retryAfter) && retryAfter >= 1 && retryAfter <= 3600, `Retry-After: ${retryAfter}`);
  const body = await res.json();
  assert.ok(!/1\.2\.3\.4/.test(body.error), 'error must not leak raw IP');
});

test('global hourly limit enforced across clients', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `192.168.${i}.1` })).status, 200, `global request ${i + 1}`);
  }
  const res = await submit({ 'x-forwarded-for': '192.168.255.1' });
  assert.equal(res.status, 429);
});

test('global daily limit enforced across UTC hours', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const hourMs = 60 * 60 * 1000;
  // Hour 0: 20 allowed (global hourly full).
  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `10.0.0.${i}` })).status, 200, `hour0 request ${i}`);
  }
  // Hour 1: 20 more allowed (hourly window rolled over; daily at 40).
  state.nowValue = new Date(baseNow.getTime() + hourMs);
  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `10.0.1.${i}` })).status, 200, `hour1 request ${i}`);
  }
  // Hour 2: first 10 allowed (daily reaches 50), 11th denied by daily although hourly is fresh.
  state.nowValue = new Date(baseNow.getTime() + 2 * hourMs);
  for (let i = 0; i < 10; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `10.0.2.${i}` })).status, 200, `hour2 request ${i}`);
  }
  const res = await submit({ 'x-forwarded-for': '10.0.2.10' });
  assert.equal(res.status, 429, 'daily limit must block before hourly limit');
  const retryAfter = Number(res.headers.get('Retry-After'));
  assert.ok(retryAfter >= 1 && retryAfter <= 24 * 60 * 60, `daily Retry-After: ${retryAfter}`);
});

test('UTC hourly window rollover permits new window', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200);
  }
  assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 429);

  state.nowValue = new Date(baseNow.getTime() + 61 * 60 * 1000);
  assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200, 'new UTC hour allows request');
});

test('Retry-After accounts for every applicable blocked window', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  for (let hour = 0; hour < 2; hour++) {
    state.nowValue = new Date(baseNow.getTime() + hour * 3600000);
    for (let i = 0; i < (hour === 0 ? 20 : 10); i++) {
      assert.equal((await submit({ 'x-forwarded-for': `10.0.${hour}.${i}` })).status, 200);
    }
  }
  state.nowValue = new Date(baseNow.getTime() + 2 * 3600000);
  // Reach 50 daily, 20 hourly, and five on the same IP.
  for (let i = 0; i < 5; i++) assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200);
  for (let i = 0; i < 15; i++) assert.equal((await submit({ 'x-forwarded-for': `192.168.99.${i}` })).status, 200);
  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 429);
  const retryAfter = Number(res.headers.get('Retry-After'));
  assert.equal(retryAfter, 12 * 3600);
});

test('route responses with a serial transaction double (not a PostgreSQL concurrency test)', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const results = await Promise.all(Array.from({ length: 10 }, () => submit({ 'x-forwarded-for': '1.2.3.4' })));
  const allowed = results.filter((r) => r.status === 200).length;
  const denied = results.filter((r) => r.status === 429).length;
  assert.equal(allowed, 5, 'exactly five concurrent reservations allowed');
  assert.equal(denied, 5, 'exactly five concurrent reservations denied');
  assert.equal(results.filter((r) => r.status === 500 || r.status === 503).length, 0);

  // NOTE: This verifies the code path under a mocked serialized transaction.
  // Real PostgreSQL concurrency safety relies on the advisory lock in the
  // production reservation transaction and is not proven by mocks.
});

test('atomic denial performs no partial increments and creates no rows', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  const counters = mod.counters;
  clearCounters(state);

  // Exhaust global hourly with 20 distinct IPs.
  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `172.16.0.${i}` })).status, 200);
  }
  const rowsBefore = counters.size;
  const globalHourlyBefore = [...counters.entries()].find(([k]) => k.startsWith('contact:global:h'));
  assert.equal(globalHourlyBefore?.[1]?.count, 20);

  // A new IP is denied by the global hourly limit; no row may be created for it.
  const res = await submit({ 'x-forwarded-for': '172.16.255.255' });
  assert.equal(res.status, 429);
  assert.equal(counters.size, rowsBefore, 'denied request must not create a counter row');
  const globalHourlyAfter = [...counters.entries()].find(([k]) => k.startsWith('contact:global:h'));
  assert.equal(globalHourlyAfter?.[1]?.count, 20, 'global hourly count must not be incremented by denial');
});

test('database failure fails closed with 503 and zero Resend calls', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow, dbError: true };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 503);
  assert.equal(state.resendSendCalls, 0, 'Resend must not be called when quota reservation fails');
});

test('malformed database time fails closed with 503 and zero Resend calls', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow, nowMalformed: true };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 503);
  assert.equal(state.resendSendCalls, 0);
});

test('missing database time fails closed with 503 and zero Resend calls', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow, nowMissing: true };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 503);
  assert.equal(state.resendSendCalls, 0);
});

test('missing HMAC secret fails closed with 503', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const orig = process.env.RATE_LIMIT_HMAC_SECRET;
  delete process.env.RATE_LIMIT_HMAC_SECRET;
  try {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 503);
  } finally {
    process.env.RATE_LIMIT_HMAC_SECRET = orig;
  }
});

test('short HMAC secret fails closed with 503', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const orig = process.env.RATE_LIMIT_HMAC_SECRET;
  process.env.RATE_LIMIT_HMAC_SECRET = 'short';
  try {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 503);
  } finally {
    process.env.RATE_LIMIT_HMAC_SECRET = orig;
  }
});

test('header spoofing is not trusted outside verified Vercel environment', async () => {
  setProxyEnv(false);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  // Spoofed forwarding headers must resolve to the shared unknown identity.
  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': i % 2 === 0 ? '1.2.3.4' : '9.9.9.9' })).status, 200);
  }
  // All share one identity, so the 6th request is denied for that shared identity.
  assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 429);

  setProxyEnv(true);
});

test('IPv4 and IPv6 canonical normalization', async () => {
  const { normalizeIp, createClientIdentifier } = require(CLIENT_IP_PATH);

  assert.equal(normalizeIp('1.2.3.4'), '1.2.3.4');
  assert.equal(normalizeIp('  1.2.3.4  '), '1.2.3.4');
  assert.equal(normalizeIp(null), null);
  assert.equal(normalizeIp(''), null);
  assert.equal(normalizeIp('not-an-ip'), null);
  assert.equal(normalizeIp('999.999.999.999'), null);
  assert.equal(normalizeIp('01.02.03.04'), null); // leading zeros rejected

  // IPv4-mapped IPv6 normalizes to equivalent IPv4 identity.
  assert.equal(normalizeIp('::ffff:1.2.3.4'), '1.2.3.4');
  assert.equal(
    createClientIdentifier(normalizeIp('::ffff:1.2.3.4'), 'x'.repeat(32)),
    createClientIdentifier(normalizeIp('1.2.3.4'), 'x'.repeat(32))
  );

  // Equivalent IPv6 representations canonicalize to the same full form.
  const full = '2001:0db8:0000:0000:0000:0000:0000:0001';
  assert.equal(normalizeIp('2001:db8::1'), full);
  assert.equal(normalizeIp('2001:0db8:0000:0000:0000:0000:0000:0001'), full);
  assert.equal(normalizeIp('2001:db8:0:0:0:0:0:1'), full);

  assert.equal(normalizeIp('::ffff:999.999.999.999'), null);
  assert.equal(normalizeIp('1:::2'), null);
  for (const ip of ['192.0.2.1', '::ffff:192.0.2.1', '::ffff:c000:201',
    '0000:0000:0000:0000:0000:ffff:c000:0201', '0:0:0:0:0:FFFF:192.0.2.1']) {
    assert.equal(normalizeIp(ip), '192.0.2.1');
  }
  assert.equal(normalizeIp('fe80::1%eth0'), null);
  assert.equal(normalizeIp('::ffff:192.0.2.1%eth0'), null);
});

test('invalid requests consume no quota', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  const bad = await POST(new Request('https://example.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '1.2.3.4' },
    body: JSON.stringify({ name: 5, email: 'ada@example.test', message: 'hello' }),
  }));
  assert.equal(bad.status, 400);
  assert.equal(state.increments, undefined);
  assert.equal(state.counters.size, 0);
  assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200);
});

test('failed email delivery retains reserved quota and is not refunded', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow, resendError: true };
  const mod = loadRoute(state);
  POST = mod.POST;
  clearCounters(state);

  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 500, `delivery failure ${i + 1}`);
  }
  assert.equal(state.resendSendCalls, 5, 'quota was reserved for five attempts');

  // Quota remains reserved despite failed delivery; rate limit denies before Resend.
  assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 429);
  assert.equal(state.resendSendCalls, 5, 'Resend not called for denied request');
});

test('first admitted request per UTC hour executes bounded PostgreSQL cleanup SQL', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;

  assert.equal((await submit()).status, 200);
  assert.equal((await submit()).status, 200);
  for (let i = 0; i < 5; i++) await submit();
  assert.equal(state.cleanupCalls, 1);
  state.nowValue = new Date(baseNow.getTime() + 3600000);
  assert.equal((await submit()).status, 200);
  assert.equal(state.cleanupCalls, 2);
});

test('rejected requests do not create unlimited rows under repeated denial', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow };
  const mod = loadRoute(state);
  POST = mod.POST;
  const counters = mod.counters;
  clearCounters(state);

  for (let i = 0; i < 5; i++) assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200);
  const rowsAfterAllowed = counters.size;

  for (let i = 0; i < 100; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 429);
  }
  assert.equal(counters.size, rowsAfterAllowed, 'repeated denials must not create rows');
});

test('second increment failure escapes transaction and prevents delivery', async () => {
  setProxyEnv(true);
  const state = { nowValue: baseNow, failIncrement: 2 };
  POST = loadRoute(state).POST;
  assert.equal((await submit()).status, 503);
  assert.equal(state.increments, 2);
  assert.equal(state.counters.size, 0);
  assert.equal(state.resendSendCalls, undefined);
});
