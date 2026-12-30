/* eslint-disable @typescript-eslint/no-require-imports -- Exercise the real adapter without issuing queries. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const Module = require('node:module');
const { createRequire } = Module;
const { Client } = createRequire(require.resolve('@prisma/adapter-pg'))('pg');
const { Socket } = require('node:net');
const ca = readFileSync(`${__dirname}/fixtures/runtime-test-ca.pem.txt`, 'utf8').trim().replaceAll('\r\n', '\n');
const remote = 'postgresql://fixture:dummy-private-marker@pooler.example.test:6543/app';
const loopback = 'postgresql://fixture:dummy-private-marker@127.0.0.1:1/app';
const path = require.resolve('../src/lib/prisma/client.ts');

function setup(t) {
  const keys = ['NODE_ENV', 'DATABASE_URL', 'DATABASE_CA_CERT', 'DATABASE_ALLOW_PLAINTEXT_LOOPBACK', 'PGSSLMODE'];
  const old = keys.map((key) => process.env[key]);
  const oldPrisma = globalThis.prisma;
  delete globalThis.prisma;
  process.env.PGSSLMODE = 'no-verify';
  t.mock.method(Socket.prototype, 'connect', () => assert.fail('Unexpected socket connection'));
  t.after(() => {
    keys.forEach((key, i) => { if (old[i] === undefined) delete process.env[key]; else process.env[key] = old[i]; });
    if (oldPrisma === undefined) delete globalThis.prisma; else globalThis.prisma = oldPrisma;
    delete require.cache[path];
  });
}

function load({ url = remote, pem, env = 'production', plaintext } = {}) {
  process.env.NODE_ENV = env;
  process.env.DATABASE_URL = url;
  if (pem === undefined) delete process.env.DATABASE_CA_CERT; else process.env.DATABASE_CA_CERT = pem;
  if (plaintext === undefined) delete process.env.DATABASE_ALLOW_PLAINTEXT_LOOPBACK;
  else process.env.DATABASE_ALLOW_PLAINTEXT_LOOPBACK = plaintext;
  const original = Module._load;
  try {
    Module._load = function (id, ...args) {
      if (id === '@/lib/generated/prisma/client') return { PrismaClient: class { constructor({ adapter }) { this.adapter = adapter; } } };
      return original.call(this, id, ...args);
    };
    delete require.cache[path];
    return require(path).prisma;
  } finally { Module._load = original; }
}

for (const [label, pem] of [
  ['multiline LF', ca],
  ['multiline CRLF', ca.replaceAll('\n', '\r\n')],
  ['escaped', ca.replaceAll('\n', '\\n')],
]) {
  test(`effective pg TLS and pool settings with ${label} PEM`, async (t) => {
    setup(t);
    const adapter = await load({ pem, url: `${remote}?application_name=myportfolio` }).adapter.connect();
    t.after(() => adapter.dispose());
    const pool = adapter.underlyingDriver();
    const pg = new Client(pool.options);
    assert.equal(pg.ssl?.rejectUnauthorized, true);
    assert.equal(pg.ssl.ca, ca);
    assert.equal(pg.ssl.checkServerIdentity, undefined);
    assert.equal(pg.host, 'pooler.example.test');
    assert.equal(pg.port, 6543);
    assert.equal(pg.connectionParameters.application_name, 'myportfolio');
    assert.equal(pool.options.max, 1);
    assert.equal(pool.options.connectionTimeoutMillis, 2000);
    assert.equal(pool.options.idleTimeoutMillis, 10000);
  });
}

for (const [label, pem] of [['missing', undefined], ['empty', ' '], ['malformed', 'dummy-private-marker'], ['trailing garbage', `${ca}\ndummy-private-marker`]]) {
  test(`rejects ${label} CA without disclosing configuration`, (t) => {
    setup(t);
    assert.throws(() => load({ pem }), { message: 'Missing or invalid DATABASE_CA_CERT' });
  });
}

for (const query of ['sslmode=disable', 'sslcert=dummy-private-marker', 'sslkey=foo', 'sslrootcert=foo', 'ssl=0', 'uselibpqcompat=true', 'sslnegotiation=direct', 'sslaccept=strict', 'sslmode=verify-full&sslmode=disable', '%73sl%6dode=disable', 'SSLMode=disable', 'host=other.example.test', 'application_name=a&%61pplication_name=b', 'connectionTimeoutMillis=0']) {
  test(`rejects runtime URL override: ${query.split('=')[0]}`, (t) => {
    setup(t);
    assert.throws(() => load({ pem: ca, url: `${remote}?${query}` }), { message: 'Missing or invalid DATABASE_URL' });
  });
}

for (const [label, options] of [
  ['remote development opt-in', { env: 'development', plaintext: '1' }],
  ['loopback without opt-in', { url: loopback, env: 'test' }],
  ['production loopback opt-in', { url: loopback, plaintext: '1' }],
  ['lookalike loopback', { url: loopback.replace('127.0.0.1', '127.0.0.1.example.test'), env: 'test', plaintext: '1' }],
]) {
  test(`rejects plaintext: ${label}`, (t) => {
    setup(t);
    assert.throws(() => load(options), { message: 'Missing or invalid DATABASE_CA_CERT' });
  });
}

for (const host of ['127.0.0.1', '[::1]']) {
  test(`explicit non-production fixture exception for ${host} preserves singleton reuse`, async (t) => {
    setup(t);
    const args = { url: loopback.replace('127.0.0.1', host), env: 'test', plaintext: '1' };
    const first = load(args);
    assert.equal(load(args), first);
    const adapter = await first.adapter.connect();
    t.after(() => adapter.dispose());
    const pg = new Client(adapter.underlyingDriver().options);
    assert.equal(pg.ssl, false);
    assert.equal(pg.host, host === '[::1]' ? '::1' : host);
  });
}

for (const url of [
  'postgresql://:dummy-private-marker@pooler.example.test/db',
  'postgresql://fixture@pooler.example.test/db',
  'postgresql://fixture:@pooler.example.test/db',
  'postgresql://fixture:dummy-private-marker@pooler.example.test',
  'postgresql://fixture:dummy-private-marker@pooler.example.test/',
]) {
  test('rejects missing URL identity instead of using pg defaults', (t) => {
    setup(t);
    assert.throws(() => load({ url, pem: ca }), { message: 'Missing or invalid DATABASE_URL' });
  });
}

for (const [when, time] of [['not yet valid', '2025-01-01'], ['expired', '2060-01-01']]) {
  test(`rejects ${when} CA before connecting`, (t) => {
    setup(t);
    t.mock.method(Date, 'now', () => Date.parse(time));
    assert.throws(() => load({ pem: ca }), { message: 'Missing or invalid DATABASE_CA_CERT' });
  });
}

test('effective pg identity uses decoded URL fields instead of ambient defaults', async (t) => {
  setup(t);
  for (const [key, value] of Object.entries({ PGHOST: 'other.example.test', PGHOSTADDR: '192.0.2.1', PGPORT: '1', PGUSER: 'other', PGPASSWORD: 'other', PGDATABASE: 'other', PGSERVICE: 'other', PGSSLNEGOTIATION: 'direct', NODE_TLS_REJECT_UNAUTHORIZED: '0' })) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => { if (original === undefined) delete process.env[key]; else process.env[key] = original; });
  }
  const adapter = await load({ url: 'postgresql://fixture:p%40ss@pooler.example.test:6543/db%2Fname%3F%23%252F', pem: ca }).adapter.connect();
  t.after(() => adapter.dispose());
  const pg = new Client(adapter.underlyingDriver().options);
  assert.equal(pg.host, 'pooler.example.test');
  assert.equal(pg.port, 6543);
  assert.equal(pg.user, 'fixture');
  assert.equal(pg.password, 'p@ss');
  assert.equal(pg.sslNegotiation, 'postgres');
  assert.equal(pg.ssl.rejectUnauthorized, true);
  assert.equal(pg.ssl.checkServerIdentity, undefined);
  assert.equal(pg.database, 'db/name?#%2F');
});

for (const url of ['https://dummy-private-marker@host/db', 'postgresql://u:%ZZ@host/db', 'postgresql://u:p@host/db#dummy-private-marker', 'postgresql://u:p@%2Ftmp/db', 'postgresql://u:p@%31%32%37.0.0.1/db']) {
  test('invalid runtime URL fails with a sanitized message', (t) => {
    setup(t);
    assert.throws(() => load({ url, pem: ca }), { message: 'Missing or invalid DATABASE_URL' });
  });
}
