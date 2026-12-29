/* eslint-disable @typescript-eslint/no-require-imports -- Mock constructors, never connect. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const db = 'postgresql://fixture:p%40ss@127.0.0.1:1/db?application_name=test';
const origin = 'https://storage.example.test';
const marker = 'sensitive-fixture';
function load(path, mocks) {
  const original = Module._load;
  try {
    Module._load = function (id, ...rest) { return mocks[id] ?? original.call(this, id, ...rest); };
    delete require.cache[require.resolve(path)];
    return require(path);
  } finally { Module._load = original; }
}
for (const value of [undefined, `https://${marker}@localhost/db`, db]) {
  test(`Prisma adapter: ${value === db ? 'valid' : value ? 'malformed' : 'missing'}`, () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_ALLOW_PLAINTEXT_LOOPBACK = '1';
    delete process.env.DATABASE_CA_CERT;
    if (value) process.env.DATABASE_URL = value; else delete process.env.DATABASE_URL;
    const calls = [];
    const init = () => load('../src/lib/prisma/client.ts', {
      '@prisma/adapter-pg': { PrismaPg: class { constructor(options) { calls.push(options.host); } } },
      '@/lib/generated/prisma/client': { PrismaClient: class {} },
    });
    if (value === db) init(); else assert.throws(init, { message: 'Missing or invalid DATABASE_URL' });
    assert.deepEqual(calls, value === db ? ['127.0.0.1'] : []);
  });
}
for (const [label, url, key] of [['missing', origin, ''], ['malformed URL', `${origin}/${marker}`, marker], ['bad key', origin, ` ${marker}`], ['valid', origin, marker]]) {
  test(`storage repository: ${label}`, async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = url;
    process.env.SUPABASE_SERVICE_ROLE_KEY = key;
    const calls = [];
    const repo = load('../src/repositories/storage.repository.ts', { '@supabase/supabase-js': { createClient: (...args) => {
      calls.push(args.slice(0, 2)); return { storage: { from: () => ({ remove: async () => ({}) }) } };
    } } });
    const result = await repo.deleteObject('file.jpg');
    assert.equal(result.success, label === 'valid');
    assert.ok(!JSON.stringify(result).includes(marker));
    assert.deepEqual(calls, label === 'valid' ? [[origin, marker]] : []);
  });
}
for (const [label, key, from, to, status] of [
  ['missing key', '', 'from@example.test', 'to@example.test', 500],
  ['invalid key', `${marker} bad`, 'from@example.test', 'to@example.test', 500],
  ['invalid sender', marker, `${marker} <junk>`, 'to@example.test', 503],
  ['invalid recipient', marker, 'from@example.test', marker, 503],
  ['display sender', marker, 'Portfolio Owner <from@example.test>', 'to@example.test', 200],
]) {
  test(`contact config: ${label}`, async (t) => {
    Object.assign(process.env, { RESEND_API_KEY: key, CONTACT_FROM_EMAIL: from, CONTACT_RECEIVER_EMAIL: to, RATE_LIMIT_HMAC_SECRET: 'b'.repeat(32) });
    const log = t.mock.method(console, 'error', () => {});
    const events = [];
    const { POST } = load('../src/app/api/contact/route.ts', { '@/lib/prisma/client': { prisma: { $transaction: async (fn) => fn({ $executeRaw: async () => 0, $queryRaw: async (sql) => { const s = String(sql); if (s.includes('extract(epoch FROM clock_timestamp())')) return [{ now: Date.now() }]; return [{ count: 0 }]; } }), $executeRaw: async () => 0 } }, resend: { Resend: class {
      constructor() { events.push('init'); } emails = { send: async () => { events.push('send'); return { data: {} }; } };
    } } });
    const res = await POST(new Request('https://example.test', { method: 'POST', body: JSON.stringify({ name: 'Ada', email: 'a@example.test', message: 'hello' }) }));
    assert.equal(res.status, status);
    assert.deepEqual(events, status === 200 ? ['init', 'send'] : []);
    assert.ok(!(await res.text()).includes(marker));
    assert.ok(!JSON.stringify(log.mock.calls.map(c => c.arguments)).includes(marker));
  });
}
