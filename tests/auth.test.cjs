/* eslint-disable @typescript-eslint/no-require-imports -- Load application modules after installing test-only dependency mocks. */
// Run: node --import tsx --test tests/auth.test.cjs
const assert = require('node:assert/strict');
const { beforeEach, test } = require('node:test');
const Module = require('node:module');
const { NextRequest } = require('next/server');

let user, admin, lookupError, signInError, signOutError, refresh, writes, mutations, scopedSignOut;
const cacheHeaders = { 'Cache-Control': 'private, no-store', Expires: '0', Pragma: 'no-cache' };
const cookies = [{ name: 'mock-session', value: 'fixture', options: { path: '/', sameSite: 'lax' } }];
const originalLoad = Module._load;
Module._load = function (id, ...args) {
  if (id === '@supabase/ssr') return { createServerClient: (_url, _key, { cookies: adapter }) => ({ auth: {
    getUser: async () => { if (refresh) await adapter.setAll(cookies, cacheHeaders); return { data: { user } }; },
    signInWithPassword: async () => {
      if (signInError) return { error: { message: 'Invalid login' } };
      await adapter.setAll(cookies, cacheHeaders);
      return { data: { user, session: { access_token: 'fixture', refresh_token: 'fixture' } }, error: null };
    },
    signOut: async (options) => {
      scopedSignOut = options?.scope;
      if (signOutError) return { error: new Error('Unavailable') };
      await adapter.setAll([{ ...cookies[0], value: '', options: { path: '/', maxAge: 0 } }], cacheHeaders);
      return { error: null };
    },
  } }) };
  if (id === 'next/headers') return { cookies: async () => ({ getAll: () => [], set: (...args) => writes.push(args) }) };
  if (id === '@/lib/prisma/client') return { prisma: { adminUser: { findUnique: async ({ where }) => {
    if (lookupError) throw new Error('Unavailable');
    return admin && where.supabaseUserId === user?.id ? { id: 'admin-fixture' } : null;
  } } } };
  if (id === '@/components/layout') return { AdminLayout: () => null };
  if (id === '@/controllers/site-settings.controller' || id === '@/controllers/hero.controller') {
    return new Proxy({}, { get: () => () => { mutations++; throw new Error('Unexpected controller call'); } });
  }
  return originalLoad.call(this, id, ...args);
};
const layout = require('../src/app/myadmin/(dashboard)/layout.tsx').default;
const login = require('../src/app/api/auth/login/route.ts').POST;
const logout = require('../src/app/api/auth/logout/route.ts').POST;
const settings = require('../src/app/api/settings/route.ts').PUT;
const hero = require('../src/app/api/hero/route.ts').PUT;
const { proxy } = require('../src/proxy.ts');
Module._load = originalLoad;

beforeEach(() => {
  user = { id: 'user-fixture' };
  admin = true;
  lookupError = signInError = signOutError = refresh = false;
  writes = [];
  mutations = 0;
  scopedSignOut = undefined;
});
const credentials = () => new Request('https://example.test/api/auth/login', {
  method: 'POST', body: JSON.stringify({ email: 'admin@example.test', password: 'fixture-password' }),
});
const denied = (path) => (error) => error.digest?.includes(`;${path};`) === true;

test('anonymous CMS render redirects to login', async () => { user = null; await assert.rejects(async () => layout({}), denied('/myadmin/login')); });
test('non-admin CMS render redirects outside CMS', async () => { admin = false; await assert.rejects(async () => layout({}), denied('/')); });
test('admin CMS render succeeds, then revoked membership denies a fresh render', async () => {
  assert.ok(await layout({}));
  admin = false;
  await assert.rejects(async () => layout({}), denied('/'));
});
test('lookup failure denies CMS and protected API requests', async () => {
  lookupError = true;
  await assert.rejects(async () => layout({}), denied('/'));
  assert.equal((await settings({})).status, 500);
  assert.equal(mutations, 0);
});
test('non-admin settings PUT returns 403 before parsing or mutation', async () => {
  admin = false;
  const response = await settings({ json: () => assert.fail('Body parsed before authorization') });
  assert.equal(response.status, 403);
  assert.equal(mutations, 0);
});
test('settings and Hero PUT preserve anonymous 401 and non-admin 403', async () => {
  admin = false;
  for (const handler of [settings, hero]) assert.equal((await handler({})).status, 403);
  user = null;
  for (const handler of [settings, hero]) assert.equal((await handler({})).status, 401);
  assert.equal(mutations, 0);
});
test('admin login writes session cookies but no credentials or identity in response body', async () => {
  const response = await login(credentials());
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(Object.keys(body).sort(), ['message', 'success']);
  assert.equal(body.success, true);
  assert.equal(writes.length, 1);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
  assert.equal(response.headers.get('pragma'), 'no-cache');
});
test('failed credentials never write a session', async () => {
  signInError = true;
  const response = await login(credentials());
  assert.equal(response.status, 401);
  assert.equal(writes.length, 0);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});
test('non-admin login does not publish new session cookies even if cleanup fails', async () => {
  admin = false;
  signOutError = true;
  assert.equal((await login(credentials())).status, 401);
  assert.equal(writes.length, 0);
  assert.equal(scopedSignOut, 'local');
});
test('login lookup failure does not publish new session cookies', async () => {
  lookupError = true;
  assert.equal((await login(credentials())).status, 500);
  assert.equal(writes.length, 0);
});
for (const [path, status, location] of [['/myadmin/dashboard', 200, null], ['/myadmin/login', 307, '/myadmin/dashboard']]) {
  test(`refresh cookies and cache headers survive proxy response ${status}`, async () => {
    refresh = true;
    const response = await proxy(new NextRequest(`https://example.test${path}`));
    assert.equal(response.status, status);
    if (location) assert.equal(response.headers.get('location'), `https://example.test${location}`);
    assert.equal(response.cookies.get('mock-session')?.sameSite, 'lax');
    for (const [name, value] of Object.entries(cacheHeaders)) assert.equal(response.headers.get(name), value);
  });
}
test('logout success clears cookies and cannot be cached', async () => {
  const response = await logout();
  assert.equal(response.status, 200);
  assert.equal(writes[0][2].maxAge, 0);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});
test('logout error does not report success', async () => {
  signOutError = true;
  const response = await logout();
  assert.equal(response.status, 500);
  assert.equal((await response.json()).success, false);
});
