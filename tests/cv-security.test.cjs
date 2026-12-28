/* eslint-disable @typescript-eslint/no-require-imports -- Install boundary mocks before loading handlers. */
process.env.NEXT_PUBLIC_SITE_URL = 'https://portfolio.example.test';
const assert = require('node:assert/strict');
const { beforeEach, test } = require('node:test');
const Module = require('node:module');

const origin = 'https://storage.example.test';
const prefix = `${origin}/storage/v1/object/public/cv/`;
const id = '11111111-1111-1111-1111-111111111111';
const context = { params: Promise.resolve({ id }) };
let row, events, denied, cleanupError, updateError, listQuery, shared, listRows, afterRemove, afterUpdate;
const cv = {
  findMany: async (query) => {
    listQuery = query;
    return [...(listRows ?? (row ? [row] : []))].sort((a, b) => {
      for (const clause of query.orderBy) {
        const [field, direction] = Object.entries(clause)[0];
        if (a[field] > b[field]) return direction === 'desc' ? -1 : 1;
        if (a[field] < b[field]) return direction === 'desc' ? 1 : -1;
      }
      return 0;
    });
  },
  findUnique: async () => row,
  findFirst: async ({ where }) => shared || (row?.fileUrl === where.fileUrl && row.id !== where.id?.not ? row : null),
  update: async ({ where, data }) => {
    events.push('update');
    if (updateError || !row || (where.fileUrl !== undefined && where.fileUrl !== row.fileUrl)) {
      throw Object.assign(new Error('private database error'), { code: 'P2025' });
    }
    row = { ...row, ...data };
    if (afterUpdate) throw new Error('private connection error after write');
    return row;
  },
  delete: async ({ where }) => {
    events.push('delete');
    if (!row || (where.fileUrl !== undefined && where.fileUrl !== row.fileUrl)) {
      throw Object.assign(new Error('private database error'), { code: 'P2025' });
    }
    const previous = row;
    row = null;
    return previous;
  },
};
globalThis.fetch = async (input, init) => {
  const url = new URL(input);
  assert.equal(url.hostname, 'storage.example.test');
  if (init.method === 'POST' && url.pathname.startsWith('/storage/v1/object/cv/')) {
    events.push('upload');
    return Response.json({ Key: url.pathname });
  }
  if (init.method === 'DELETE' && url.pathname === '/storage/v1/object/cv') {
    for (const path of JSON.parse(init.body).prefixes) events.push(`remove:${path}`);
    if (cleanupError) throw new Error('private storage error');
    afterRemove?.();
    return Response.json([]);
  }
  assert.fail(`Unexpected storage request: ${init.method} ${url.pathname}`);
};
const load = Module._load;
Module._load = function (name, ...args) {
  if (name === '@/lib/prisma/client') return { prisma: { cv } };
  if (name === '@/lib/auth/admin') return { verifyAdmin: async () => denied ? { response: new Response(null, { status: denied }) } : {} };
  if (name === 'next/cache') return { revalidatePath: (path) => events.push(`revalidate:${path}`) };
  return load.call(this, name, ...args);
};
const service = require('../src/services/cv.service.ts');

for (const key of ['', 'sensitive-fixture invalid']) {
  test(`CV storage rejects ${key ? 'malformed' : 'missing'} service key before external requests`, async (t) => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = key;
    const log = t.mock.method(console, 'error', () => {});
    const file = new File(['%PDF-1.7'], 'new.pdf', { type: 'application/pdf' });
    await assert.rejects(service.uploadCvFile(file), { name: 'CvUploadError', status: 500, message: 'Server storage upload is not configured.' });
    assert.deepEqual(await service.deleteCvFile(`${prefix}old.pdf`), { success: false, error: 'Storage cleanup unavailable.' });
    assert.deepEqual(events, []);
    assert.ok(!JSON.stringify(log.mock.calls.map(call => call.arguments)).includes('sensitive-fixture'));
  });
}
const { GET, PUT, DELETE } = require('../src/app/api/cv/[id]/route.ts');
const collection = require('../src/app/api/cv/route.ts');
Module._load = load;

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = origin;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'fixture';
  events = [];
  listRows = afterRemove = undefined;
  denied = cleanupError = updateError = shared = afterUpdate = false;
  row = { id, fileName: 'CV.pdf', fileUrl: `${prefix}old.pdf`, fileSize: 10n, uploadedAt: new Date(100), createdAt: new Date(50), updatedAt: new Date(100) };
});

const request = (query = '') => new Request(`https://portfolio.example.test/api/cv${query}`);
const formRequest = (file) => {
  const form = new FormData();
  form.set('fileName', 'Renamed CV');
  if (file) form.set('file', new File(['%PDF-1.7'], 'new.pdf', { type: 'application/pdf' }));
  return new Request(request().url, { method: 'PUT', headers: { origin: 'https://portfolio.example.test' }, body: form });
};

test('public collection lists metadata without admin timestamps in deterministic newest-first order', async () => {
  denied = 401;
  listRows = [row, { ...row, id: 'b', createdAt: new Date(60) },
    { ...row, id: 'c', createdAt: new Date(60) }, { ...row, id: 'a', uploadedAt: new Date(110) }];
  const { data } = await (await collection.GET(request())).json();
  assert.deepEqual(data.map((item) => item.id), ['a', 'c', 'b', id]);
  for (const item of data) assert.deepEqual(Object.keys(item).sort(), ['fileName', 'fileSize', 'fileUrl', 'id']);
  assert.equal(data[0].fileSize, 10);
  assert.deepEqual(listQuery.orderBy, [{ uploadedAt: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }]);
});

test('empty public collection returns an empty array', async () => {
  row = null;
  denied = 401;
  assert.deepEqual(await (await collection.GET(request())).json(), { success: true, data: [] });
});

test('admin metadata includes timestamps in collection and detail', async () => {
  for (const response of [await GET(request(), context), await collection.GET(request('?scope=admin'))]) {
    assert.equal(response.status, 200);
    const { data } = await response.json();
    assert.deepEqual(Object.keys(Array.isArray(data) ? data[0] : data).sort(),
      ['createdAt', 'fileName', 'fileSize', 'fileUrl', 'id', 'updatedAt', 'uploadedAt']);
  }
});

test('admin scope and mutations still require authorization', async () => {
  denied = 403;
  assert.equal((await GET(request(), context)).status, 403);
  assert.equal((await collection.GET(request('?scope=admin'))).status, 403);
  assert.equal((await PUT({ formData: () => assert.fail('unauthorized body read') }, context)).status, 403);
  assert.equal((await DELETE(new Request(request().url, { method: 'DELETE', headers: { origin: 'https://portfolio.example.test' } }), context)).status, 403);
  assert.deepEqual(events, []);
});

test('cleanup declines alternate origins and ambiguous object paths before storage access', async () => {
  for (const url of [
    `${prefix.replace('test/', 'test:444/')}old.pdf`, `${prefix}folder%2Fold.pdf`,
    `${prefix}folder/../old.pdf`, `${prefix}folder/%2e%2e/old.pdf`,
    `${prefix}folder%5Cold.pdf`, `${prefix}old.pdf?download`, `${prefix}old.pdf#fragment`,
    `${prefix.replace('/cv/', '/other/')}old.pdf`,
  ]) assert.equal((await service.deleteCvFile(url)).success, false, url);
  assert.deepEqual(events, []);
});

test('PUT rejects oversized multipart bodies before upload or write', async () => {
  const response = await PUT(new Request(request().url, {
    method: 'PUT',
    headers: { origin: 'https://portfolio.example.test', 'Content-Type': 'multipart/form-data; boundary=test', 'Content-Length': String(11 * 1024 * 1024) },
    body: '--test--',
  }), context);
  assert.equal(response.status, 413);
  assert.deepEqual(events, []);
});

test('rename only preserves file URL and upload timestamp', async () => {
  const original = row;
  const response = await PUT(formRequest(false), context);
  assert.equal(response.status, 200);
  assert.equal(row.fileUrl, original.fileUrl);
  assert.equal(row.uploadedAt, original.uploadedAt);
  assert.deepEqual(events, ['update', 'revalidate:/']);
});

test('replacement refreshes timestamp and commits before storage cleanup, reporting partial success', async () => {
  cleanupError = true;
  const response = await PUT(formRequest(true), context);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.match(body.warning, /cleanup/i);
  assert.doesNotMatch(body.warning, /private storage/);
  assert.ok(row.uploadedAt.getTime() > 100);
  assert.deepEqual(events, ['upload', 'update', 'remove:old.pdf', 'revalidate:/']);
});

test('failed replacement removes only the uploaded orphan', async () => {
  updateError = true;
  const response = await PUT(formRequest(true), context);
  assert.equal(response.status, 409);
  assert.deepEqual(events.slice(0, 2), ['upload', 'update']);
  assert.match(events[2], /^remove:[0-9a-f-]+\.pdf$/);
  assert.equal(events.length, 3);
  assert.equal(row.fileUrl, `${prefix}old.pdf`);
});

test('ambiguous replacement failure preserves the uploaded object if the database references it', async () => {
  afterUpdate = true;
  const response = await PUT(formRequest(true), context);
  assert.equal(response.status, 500);
  assert.notEqual(row.fileUrl, `${prefix}old.pdf`);
  assert.deepEqual(events, ['upload', 'update']);
});

test('deletion keeps metadata when storage cleanup fails', async () => {
  cleanupError = true;
  const response = await DELETE(new Request(request().url, { method: 'DELETE', headers: { origin: 'https://portfolio.example.test' } }), context);
  const body = await response.json();
  assert.equal(response.status, 502);
  assert.equal(body.success, false);
  assert.match(body.message, /cleanup/i);
  assert.doesNotMatch(body.message, /private storage/);
  assert.equal(row.fileUrl, `${prefix}old.pdf`);
  assert.deepEqual(events, ['remove:old.pdf']);
});

test('deletion accepts an already absent object and deletes metadata only after storage', async () => {
  const response = await DELETE(new Request(request().url, { method: 'DELETE', headers: { origin: 'https://portfolio.example.test' } }), context);
  assert.equal(response.status, 200);
  assert.equal(row, null);
  assert.deepEqual(events, ['remove:old.pdf', 'delete', 'revalidate:/']);
});

test('deletion does not remove metadata for a concurrent replacement', async () => {
  afterRemove = () => { row = { ...row, fileUrl: `${prefix}replacement.pdf` }; };
  const response = await DELETE(new Request(request().url, { method: 'DELETE', headers: { origin: 'https://portfolio.example.test' } }), context);
  assert.equal(response.status, 409);
  assert.equal(row.fileUrl, `${prefix}replacement.pdf`);
  assert.deepEqual(events, ['remove:old.pdf', 'delete']);
});

test('deletion preserves a file still referenced by another CV', async () => {
  shared = true;
  const response = await DELETE(new Request(request().url, { method: 'DELETE', headers: { origin: 'https://portfolio.example.test' } }), context);
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.warning, undefined);
  assert.deepEqual(events, ['delete', 'revalidate:/']);
});

function pdfRequest(method, size, name = 'test.pdf', type = 'application/pdf', signature = '%PDF-') {
  const bytes = new Uint8Array(size);
  bytes.set(Buffer.from(signature));
  const form = new FormData();
  form.set('file', new File([bytes], name, { type }));
  return new Request(request().url, { method, headers: { origin: 'https://portfolio.example.test' }, body: form });
}

test('PDF creation and replacement reject one byte over without writes or object changes', async () => {
  const original = row;
  assert.equal((await collection.POST(pdfRequest('POST', 4194305))).status, 413);
  assert.equal((await PUT(pdfRequest('PUT', 4194305), context)).status, 413);
  assert.deepEqual(events, []);
  assert.equal(row, original);
});

test('PDF replacement accepts exactly 4 MiB', async () => {
  assert.equal((await PUT(pdfRequest('PUT', 4194304), context)).status, 200);
  assert.equal(row.fileSize, 4194304n);
  assert.deepEqual(events, ['upload', 'update', 'remove:old.pdf', 'revalidate:/']);
});

test('PDF validation rejects wrong MIME, extension and signature before writes', async () => {
  for (const args of [['a.pdf', 'image/png'], ['a.png'], ['a.pdf', 'application/pdf', 'wrong']]) {
    assert.equal((await collection.POST(pdfRequest('POST', 16, ...args))).status, 415);
  }
  assert.deepEqual(events, []);
});

test('CV creation and replacement enforce auth and CSRF before reading the body', async () => {
  const input = { url: request().url, headers: new Headers({ origin: 'https://foreign.test' }), get body() { assert.fail('body read'); } };
  for (const [auth, expected] of [[401, 401], [403, 403], [false, 403]]) {
    denied = auth;
    assert.equal((await collection.POST(input)).status, expected);
    assert.equal((await PUT(input, context)).status, expected);
  }
  assert.deepEqual(events, []);
});

test('legacy oversized CV remains public after a metadata-only rename', async () => {
  row.fileSize = 5000000n;
  assert.equal((await PUT(formRequest(false), context)).status, 200);
  const { data } = await (await collection.GET(request())).json();
  assert.equal(data[0].fileUrl, `${prefix}old.pdf`);
  assert.equal(data[0].fileSize, 5000000);
  assert.deepEqual(events, ['update', 'revalidate:/']);
});
