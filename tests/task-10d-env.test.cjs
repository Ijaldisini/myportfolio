/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { requireOrigin } = require('../src/lib/env.ts');
const Module = require('node:module');
const { NextRequest } = require('next/server');
const sdkCalls = [];
const sdk = (url, key) => { sdkCalls.push([url, key]); return {}; };
const load = Module._load;
let consumers;
try {
  Module._load = function (id, ...args) {
    if (id === '@supabase/ssr') return { createBrowserClient: sdk, createServerClient: sdk };
    if (id === 'next/headers') return { cookies: async () => ({}) };
    return load.call(this, id, ...args);
  };
  consumers = {
    browser: require('../src/lib/supabase/client.ts').createClient,
    server: require('../src/lib/supabase/server.ts').createClient,
    middleware: require('../src/lib/supabase/middleware.ts').createClient.bind(null, new NextRequest('https://example.test')),
  };
} finally {
  Module._load = load;
}

const url = 'https://fixture.supabase.example';
const key = 'fixture-public-key';
for (const [name, initialize] of Object.entries(consumers)) {
  for (const [scenario, configuredUrl, configuredKey, error] of [
    ['missing URL', undefined, key, /NEXT_PUBLIC_SUPABASE_URL/],
    ['malformed URL', 'https://fixture.supabase.example/path', key, /NEXT_PUBLIC_SUPABASE_URL/],
    ['empty query delimiter', `${url}?`, key, /NEXT_PUBLIC_SUPABASE_URL/],
    ['missing key', url, undefined, /NEXT_PUBLIC_SUPABASE_ANON_KEY/],
    ['valid config', url, key, null],
  ]) {
    test(`${name}: ${scenario}`, async (t) => {
      const vars = { NEXT_PUBLIC_SUPABASE_URL: configuredUrl, NEXT_PUBLIC_SUPABASE_ANON_KEY: configuredKey };
      for (const [variable, value] of Object.entries(vars)) {
        const previous = process.env[variable];
        const set = (v) => v === undefined ? delete process.env[variable] : (process.env[variable] = v);
        t.after(() => set(previous));
        set(value);
      }
      sdkCalls.length = 0;
      if (error) {
        await assert.rejects(async () => initialize(), error);
        assert.deepEqual(sdkCalls, []);
      } else {
        await initialize();
        assert.deepEqual(sdkCalls, [[url, key]]);
      }
    });
  }
}


test('valid origin accepted', () => {
  process.env.TEST_ORIGIN = 'https://example.test';
  assert.equal(requireOrigin(process.env.TEST_ORIGIN, 'TEST_ORIGIN'), 'https://example.test');
});

test('missing origin rejected', () => {
  delete process.env.TEST_ORIGIN;
  assert.throws(() => requireOrigin(process.env.TEST_ORIGIN, 'TEST_ORIGIN'));
});

test('malformed origin rejected', () => {
  process.env.TEST_ORIGIN = 'https://example.test/path?x=1#frag';
  assert.throws(() => requireOrigin(process.env.TEST_ORIGIN, 'TEST_ORIGIN'));
});

test('credentials rejected', () => {
  process.env.TEST_ORIGIN = 'https://user:pass@example.test';
  assert.throws(() => requireOrigin(process.env.TEST_ORIGIN, 'TEST_ORIGIN'));
});
