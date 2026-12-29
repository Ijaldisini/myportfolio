/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('mobile navigation uses a modal dialog with the same nine destinations as desktop', () => {
  const sidebar = readFileSync('src/components/layout/AdminSidebar.tsx', 'utf8');
  assert.match(sidebar, /\.showModal\(\)/);
  assert.match(sidebar, /<dialog/);
  assert.equal(sidebar.match(/href: '\/myadmin\//g).length, 9);
  assert.match(sidebar, /aria-current/);
});
