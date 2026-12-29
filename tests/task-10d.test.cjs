/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isTrustedOrigin } = require('../src/lib/csrf.ts');

process.env.NEXT_PUBLIC_SITE_URL = 'https://example.test';
process.env.NODE_ENV = 'production';
const trusted = (headers) => isTrustedOrigin(new Request('https://example.test', { headers }));

for (const origin of ['null', 'https://foreign.test', 'https://example.test/path', 'https://example.test?', 'https://user@example.test', 'https://example.test https://foreign.test', 'http://localhost:3000']) {
  test(`rejects origin ${origin}`, () => assert.equal(trusted({ origin }), false));
}
test('rejects conflicting Referer', () => assert.equal(trusted({ origin: 'https://example.test', referer: 'https://foreign.test/' }), false));
test('rejects missing origin information', () => assert.equal(trusted({}), false));
test('accepts exact Origin', () => assert.equal(trusted({ origin: 'https://example.test' }), true));
test('accepts trusted Referer fallback', () => assert.equal(trusted({ referer: 'https://example.test/admin' }), true));
test('accepts explicitly configured development QA port only in development', () => {
  process.env.CSRF_DEVELOPMENT_ORIGINS = 'http://localhost:4173';
  try {
    assert.equal(trusted({ origin: 'http://localhost:4173' }), false);
    process.env.NODE_ENV = 'development';
    assert.equal(trusted({ origin: 'http://localhost:4173' }), true);
  } finally {
    process.env.NODE_ENV = 'production';
    delete process.env.CSRF_DEVELOPMENT_ORIGINS;
  }
});
