/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://fixture.supabase.example';
const config = require('../next.config.ts').default;

test('security header values', async () => {
  const headers = await config.headers();
  const map = Object.fromEntries(headers[0].headers.map((h) => [h.key, h.value]));
  assert.equal(map['X-Content-Type-Options'], 'nosniff');
  assert.equal(map['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(map['X-Frame-Options'], 'DENY');
  assert.equal(map['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(map['Content-Security-Policy'], undefined);
  const directives = map['Content-Security-Policy-Report-Only'].split(';').map((value) => value.trim());
  assert.ok(directives.includes("img-src 'self' data: blob: https://fixture.supabase.example"));
  assert.ok(directives.includes("connect-src 'self' https://fixture.supabase.example"));
  assert.match(map['Content-Security-Policy-Report-Only'], /frame-ancestors 'none'/);
  assert.ok(!map['Strict-Transport-Security']);
});
