/* eslint-disable @typescript-eslint/no-require-imports -- Load route handlers with test-only dependency mocks. */
// Run: node --import tsx --test tests/public-api.test.cjs
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');

const id = '3bd2e9ae-73d0-4f47-ae48-b3dc78c81468';
const internalMessage = 'Mock database failure containing private connection details';
const records = {
  projects: { id, title: 'Project fixture', category: null, techStacks: [], images: [] },
  experience: { id, title: 'Experience fixture' },
  skills: { id, name: 'Skill fixture' },
};
let lookup;
const originalLoad = Module._load;
const routes = {};
try {
  Module._load = function (specifier, ...args) {
    switch (specifier) {
      case '@/lib/auth/admin': return { verifyAdmin: () => assert.fail('Public GET must not require admin auth') };
      case '@/lib/prisma/client': return { prisma: { project: { findUnique: ({ where }) => lookup('projects', where.id) } } };
      case '@/controllers/experience.controller': return { getExperienceController: (id) => lookup('experience', id) };
      case '@/controllers/skill.controller': return { getSkillController: (id) => lookup('skills', id) };
      case '@/controllers/project.controller':
      case '@/services/skill.service': return {};
      default: return originalLoad.call(this, specifier, ...args);
    }
  };
  routes.projects = require('../src/app/api/projects/[id]/route.ts').GET;
  routes.experience = require('../src/app/api/experience/[id]/route.ts').GET;
  routes.skills = require('../src/app/api/skills/[id]/route.ts').GET;
} finally {
  Module._load = originalLoad;
}

function get(resource, routeId = id) {
  return routes[resource](new Request(`https://example.test/api/${resource}/${routeId}`), {
    params: Promise.resolve({ id: routeId }),
  });
}

for (const [resource, label] of [['projects', 'Project'], ['experience', 'Experience'], ['skills', 'Skill']]) {
  test(`${resource} detail GET returns a generic 500 when lookup throws`, async () => {
    lookup = async () => { throw new Error(internalMessage); };
    const response = await get(resource);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), {
      success: false,
      message: `Failed to fetch ${label.toLowerCase()}.`,
    });
  });

  test(`${resource} rejects malformed identifiers before lookup`, async () => {
    lookup = () => assert.fail('Unexpected database lookup');
    assert.equal((await get(resource, 'invalid-id')).status, 400);
  });

  test(`${resource} detail GET preserves public success and not found`, async () => {
    lookup = async (table, key) => key === id ? records[table] : null;
    const found = await get(resource);
    assert.equal(found.status, 200);
    assert.deepEqual(await found.json(), { success: true, data: records[resource] });

    const missing = await get(resource, '83b23c41-8252-4ef6-87d1-3cdb9da15063');
    assert.equal(missing.status, 404);
    assert.deepEqual(await missing.json(), { success: false, message: `${label} not found.` });
  });
}
