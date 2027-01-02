/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const css = readFileSync('src/app/globals.css', 'utf8');
test('detail keeps gallery records independent of the thumbnail and hides status', () => {
  const page = readFileSync('src/app/(public)/projects/[slug]/page.tsx', 'utf8');
  const gallery = readFileSync('src/features/project/components/ProjectGalleryImages.tsx', 'utf8');
  assert.doesNotMatch(page, /project\.status/);
  assert.match(page, /' – '/);
  assert.match(page, /images=\{project.images\}/);
  assert.match(gallery, /const primary = thumbnail;/);
  assert.match(gallery, /!primary \|\| i.imageUrl !== primary/);
  assert.match(gallery, /gallery\.length > 0/);
});
test('gallery layout stays separate from homepage cards', () => {
  assert.match(readFileSync('src/app/(public)/projects/page.tsx', 'utf8'), /className="portfolio-listing/);
  assert.doesNotMatch(css, /\.portfolio-listing \.portfolio-project-card/);
  assert.match(readFileSync('src/features/project/components/ProjectGallery.tsx', 'utf8'), /listing-grid portfolio-card-grid/);
});
test('public loading status uses the local image and motion-safe ring', () => {
  const loader = readFileSync('src/app/loading.tsx', 'utf8');
  assert.match(loader, /\.\/icon-loading\.png/);
  assert.match(loader, /role="status"/);
  assert.match(loader, /motion-safe:animate-spin/);
  assert.match(loader, /sr-only/);
});
test('homepage navigation uses native smooth scrolling only when motion is allowed', () => {
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*html:has\(\.portfolio-home\)\s*\{\s*scroll-behavior: smooth;/);
  const nav = readFileSync('src/components/navigation/FloatingNavbar.tsx', 'utf8');
  assert.match(nav, /window.scrollTo\(\{ top: 0 \}\)/);
  assert.doesNotMatch(nav, /behavior: 'smooth'/);
  assert.deepEqual(Array.from(nav.matchAll(/label: '([^']+)', href: '([^']+)'/g), m => m.slice(1)), [
    ['Home', '/'], ['About', '/#about'], ['Experience', '/#experience'], ['Skills', '/#skills'],
    ['Projects', '/projects'], ['Certificates', '/#certificates'], ['Contact', '/#contact'],
  ]);
  assert.match(readFileSync('src/features/hero/components/HeroSection.tsx', 'utf8'), /href="\/projects"/);
});
test('marquee tiles have a definite basis independent of group width', () => {
  assert.match(css, /\.skill-track li \{[^}]*flex: 0 0 72px/);
});
test('timeline connects centered highlights across card gaps', () => {
  assert.match(css, /\.portfolio-timeline::before[^}]*inset-block: 0/);
  assert.match(css, /\.portfolio-timeline > div::before[^}]*linear-gradient\(to bottom, transparent, [^,]+ 50%, transparent\)/s);
});
test('both card thumbnails reveal the underlying surface', () => {
  assert.match(css, /\.portfolio-project-card > div:first-child, \.portfolio-certificate-card > div:first-child[^}]*mask-image: linear-gradient\(to bottom, black 50%, transparent\)/s);
});
test('skill track travels right at constant speed with a static reduced-motion alternative', () => {
  assert.match(css, /from \{ transform: translateX\(calc\(-1 \* var\(--distance\)\)\)/);
  assert.match(css, /linear infinite/);
  assert.match(css, /prefers-reduced-motion: reduce[^}]*animation: none/s);
});
test('Hero has one CSS entrance owner per group and no observer targets', () => {
  const hero = readFileSync('src/features/hero/components/HeroSection.tsx', 'utf8');
  const reveal = readFileSync('src/components/glass/ScrollReveal.tsx', 'utf8');
  assert.deepEqual([...hero.matchAll(/data-hero="(\w+)"/g)].map(m => m[1]), ['title', 'bio', 'actions', 'portrait']);
  assert.doesNotMatch(hero, /data-reveal/);
  assert.doesNotMatch(reveal, /portfolio-hero|data-hero|:has\(/);
  assert.match(reveal, /useRef\(new WeakSet/);
  assert.match(css, /\[data-hero\] \{ animation: hero-entrance/);
});
