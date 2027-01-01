import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkillIcon } from '../components/SkillIcon';
import {
  SKILL_ICON_OPTIONS,
  resolveSimpleIcon,
  filterIcons,
} from './skill-icons';
import { skillSchema } from '../../../validations/skill.validation';

test('legacy identifiers and aliases retain their icons', () => {
  for (const key of 'react nextdotjs typescript javascript tailwindcss html5 css vuedotjs angular svelte astro redux bootstrap vite nodedotjs express nestjs python django fastapi php laravel go rust flutter dart kotlin swift postgresql mysql mongodb redis prisma supabase firebase graphql docker git github linux vercel figma postman'.split(
    ' ',
  )) {
    assert.ok(resolveSimpleIcon(key));
    assert.equal(resolveSimpleIcon(`si${key}.svg`), resolveSimpleIcon(key));
  }
  for (const [alias, key] of Object.entries({
    nextjs: 'nextdotjs',
    nodejs: 'nodedotjs',
    vue: 'vuedotjs',
    vuejs: 'vuedotjs',
    tailwind: 'tailwindcss',
    postgres: 'postgresql',
    css3: 'css',
    html: 'html5',
    golang: 'go',
  })) {
    assert.equal(resolveSimpleIcon(alias), resolveSimpleIcon(key));
  }
});

test('picker identifiers are unique, valid and render publicly', () => {
  assert.ok(SKILL_ICON_OPTIONS.length >= 110);
  assert.equal(
    new Set(SKILL_ICON_OPTIONS.map((o) => o.key)).size,
    SKILL_ICON_OPTIONS.length,
  );
  for (const { key, label } of SKILL_ICON_OPTIONS) {
    assert.ok(skillSchema.shape.iconName.safeParse(key).success, key);
    const html = renderToStaticMarkup(
      createElement(SkillIcon, { iconName: key, skillName: label, size: 28 }),
    );
    assert.match(html, /width="28"/, key);
    assert.doesNotMatch(html, /lucide-terminal/, key);
  }
});

test('aliases, shared categories and empty search', () => {
  for (const [query, key] of Object.entries({
    'React.js': 'react',
    'Next.js': 'nextdotjs',
    'C#': 'csharp',
    '.NET': 'dotnet',
    'Tailwind CSS': 'tailwindcss',
    'Framer Motion': 'framermotion',
  })) {
    assert.ok(
      filterIcons(query).some((o) => o.key === key),
      query,
    );
  }
  assert.ok(
    filterIcons('dart', 'Mobile Development').some((o) => o.key === 'dart'),
  );
  assert.deepEqual(filterIcons('not-a-technology'), []);
});

test('unknown identifiers retain local asset and terminal fallback', () => {
  assert.equal(resolveSimpleIcon('unknown'), null);
  assert.match(
    renderToStaticMarkup(
      createElement(SkillIcon, { iconName: 'unknown', skillName: 'Unknown' }),
    ),
    /\/icons\/unknown.svg/,
  );
  assert.match(
    renderToStaticMarkup(createElement(SkillIcon, { skillName: 'Unknown' })),
    /lucide-terminal/,
  );
});
