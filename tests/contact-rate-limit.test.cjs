/* eslint-disable @typescript-eslint/no-require-imports -- Test-only dependency mocks. */
process.env.NEXT_PUBLIC_SITE_URL = 'https://example.test';
process.env.VERCEL = '1';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');

// In-memory counter state simulating the rate_limit_counters table.
const counters = new Map();

const originalLoad = Module._load;

Module._load = function (id, ...args) {
  if (id === '@/lib/prisma/client') {
    const tx = {
      $executeRaw: async (sql, ...params) => {
        const s = String(sql);
        if (/SET LOCAL/i.test(s)) return 0;
        if (s.includes('ON CONFLICT')) {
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
        if (s.includes('SET count = count + 1')) {
          const key = String(params[0]);
          const window = String(params[1]);
          const mapKey = `${key}|${window}`;
          const row = counters.get(mapKey);
          if (row) row.count += 1;
          return 1;
        }
        return 0;
      },
      $queryRaw: async (sql, ...params) => {
        const s = String(sql);
        if (s.includes('pg_advisory_xact_lock')) return [];
        if (s.includes('extract(epoch FROM clock_timestamp())')) return [{ now: Date.now() }];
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
        $transaction: async (fn) => fn(tx),
        $executeRaw: async () => 0,
      },
    };
  }
  if (id === 'resend') return { Resend: class { emails = { send: async () => ({ data: {} }) }; } };
  if (id === '@/lib/auth/admin') return { verifyAdmin: async () => ({}) };
  return originalLoad.call(this, id, ...args);
};

const { POST } = require('../src/app/api/contact/route.ts');
Module._load = originalLoad;

Object.assign(process.env, {
  RESEND_API_KEY: 'fixture',
  CONTACT_RECEIVER_EMAIL: 'to@example.test',
  CONTACT_FROM_EMAIL: 'from@example.test',
  RATE_LIMIT_HMAC_SECRET: 'x'.repeat(32),
});

globalThis.fetch = async () => { throw new Error('Unexpected network access'); };

function submit(headers = {}) {
  return POST(new Request('https://example.test/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ name: 'Ada', email: 'ada@example.test', message: 'hello' }),
  }));
}

function clearCounters() {
  counters.clear();
}

test('first five requests from one IP allowed', async () => {
  clearCounters();
  for (let i = 0; i < 5; i++) {
    const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
    assert.equal(res.status, 200, `request ${i + 1} should be allowed`);
  }
});

test('sixth request from same IP rejected with 429 and Retry-After', async () => {
  clearCounters();
  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '1.2.3.4' })).status, 200);
  }
  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 429);
  assert.ok(res.headers.get('Retry-After'));
  const body = await res.json();
  assert.ok(!body.error.includes('1.2.3.4'));
});

test('different IP addresses are tracked separately', async () => {
  clearCounters();
  for (let i = 0; i < 5; i++) {
    assert.equal((await submit({ 'x-forwarded-for': '10.0.0.1' })).status, 200);
  }
  assert.equal((await submit({ 'x-forwarded-for': '10.0.0.1' })).status, 429);
  assert.equal((await submit({ 'x-forwarded-for': '10.0.0.2' })).status, 200);
});

test('global hourly limit enforced across clients', async () => {
  clearCounters();
  for (let i = 0; i < 20; i++) {
    assert.equal((await submit({ 'x-forwarded-for': `192.168.${i}.1` })).status, 200);
  }
  assert.equal((await submit({ 'x-forwarded-for': '192.168.255.1' })).status, 429);
});

test('invalid IP headers fall back to shared unknown identity', async () => {
  clearCounters();
  for (const headers of [
    { 'x-forwarded-for': 'not-an-ip' }, {}, { 'x-real-ip': '192.0.2.1' },
    { 'x-forwarded-for': '192.0.2.1, 192.0.2.2' }, { 'x-forwarded-for': 'fe80::1%eth0' },
  ]) {
    assert.equal((await submit(headers)).status, 200);
  }
  assert.equal((await submit({})).status, 429);
});

test('invalid contact requests do not consume quota', async () => {
  clearCounters();
  const bad = await POST(new Request('https://example.test/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '1.2.3.4' },
    body: JSON.stringify({ name: 5, email: 'ada@example.test', message: 'hello' }),
  }));
  assert.equal(bad.status, 400);
  const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
  assert.equal(res.status, 200);
});

test('missing HMAC secret fails closed with 503', async () => {
  const orig = process.env.RATE_LIMIT_HMAC_SECRET;
  delete process.env.RATE_LIMIT_HMAC_SECRET;
  try {
    const res = await submit({ 'x-forwarded-for': '1.2.3.4' });
    assert.equal(res.status, 503);
  } finally {
    process.env.RATE_LIMIT_HMAC_SECRET = orig;
  }
});
