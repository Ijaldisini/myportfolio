/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');
const load = Module._load;
const origin = 'https://portfolio.example.test';
let lookup;
let root, home, listing, detail;
const previous = process.env.NEXT_PUBLIC_SITE_URL;
try {
  process.env.NEXT_PUBLIC_SITE_URL = origin;
  Module._load = function (id, ...args) {
    if (id === '@/lib/prisma/client') return { prisma: { project: { findUnique: () => lookup() } } };
    if (id === 'next/server') return { connection: async () => {} };
    if (id.startsWith('@/') && !id.endsWith('/getProjectBySlug') || id.endsWith('.css')) return {};
    return load.call(this, id, ...args);
  };
  root = require('../src/app/layout.tsx').metadata;
  home = require('../src/app/page.tsx').metadata;
  listing = require('../src/app/(public)/projects/page.tsx').metadata;
  detail = require('../src/app/(public)/projects/[slug]/page.tsx');
} finally {
  Module._load = load;
  if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = previous;
}
const props = { params: Promise.resolve({ slug: 'requested' }) };
function check(metadata, path, title) {
  assert.equal(root.metadataBase.origin, origin);
  assert.equal(new URL(metadata.alternates.canonical, root.metadataBase).href, origin + path);
  assert.equal(new URL(metadata.openGraph.url, root.metadataBase).href, origin + path);
  assert.equal(metadata.title ? root.title.template.replace('%s', metadata.title) : root.title.default, title);
}
test('home and gallery use distinct canonical URLs and one brand', () => {
  const title = "Raditya Fahrizal - Portfolio's";
  const description = "Raditya's Personal Portfolio Website";
  check(home, '/', title);
  check(listing, '/projects', `Project Gallery | ${title}`);
  assert.equal(root.openGraph.siteName, title);
  for (const social of [root.openGraph, root.twitter, home.openGraph]) {
    assert.equal(social.title, title);
    assert.equal(social.description, description);
  }
  assert.equal(root.description, description);
  assert.equal(home.description, description);
});
test('shared social previews reference a local PNG matching the declared dimensions', async () => {
  const [image] = root.openGraph.images;
  assert.equal(root.twitter.images[0], image.url);
  assert.match(image.url, /^\/og\/[\w-]+\.png$/);
  assert.ok(image.alt);
  const file = require('node:path').join(__dirname, '../public', image.url);
  const { format, width, height } = await require('sharp')(file).metadata();
  assert.equal(format, 'png');
  assert.deepEqual([width, height], [image.width, image.height]);
});
test('home and gallery retain social preview fields', () => {
  assert.deepEqual(home.openGraph, { ...root.openGraph, url: '/' });
  assert.deepEqual(listing.openGraph, {
    ...root.openGraph, title: 'Project Gallery', description: listing.description, url: '/projects',
  });
});
test('detail retains project preview and site name', async () => {
  lookup = () => ({ title: 'Portfolio CMS', slug: 'portfolio-cms', shortDescription: 'Fixture', thumbnailUrl: '/project.png', images: [] });
  const { openGraph } = await detail.generateMetadata(props);
  assert.equal(openGraph.siteName, root.openGraph.siteName);
  assert.equal(openGraph.title, 'Portfolio CMS');
  assert.equal(openGraph.description, 'Fixture');
  assert.deepEqual(openGraph.images, ['/project.png']);
});
test('detail uses stored slug', async () => {
  lookup = () => ({ title: 'Portfolio CMS', slug: 'portfolio-cms', images: [] });
  check(await detail.generateMetadata(props), '/projects/portfolio-cms', "Portfolio CMS | Raditya Fahrizal - Portfolio's");
});
test('missing project is not indexed or canonicalized', async () => {
  lookup = () => null;
  const metadata = await detail.generateMetadata(props);
  assert.equal(metadata.alternates?.canonical, undefined);
  assert.equal(root.robots, undefined);
  assert.deepEqual(metadata.robots, { index: false });
  await assert.rejects(detail.default(props), { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
});
test('lookup failures propagate instead of becoming missing projects', async () => {
  const error = new Error('fixture failure');
  lookup = () => { throw error; };
  await assert.rejects(detail.generateMetadata(props), error);
  await assert.rejects(detail.default(props), error);
});
