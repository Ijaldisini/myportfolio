/* eslint-disable @typescript-eslint/no-require-imports -- Load routes with test-only mocks. */
process.env.NEXT_PUBLIC_SITE_URL = 'https://example.test';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');
let sent = [], status, uploads = 0;
const original = Module._load;
Module._load = function (id, ...args) {
  if (id === 'resend') return { Resend: class { emails = { send: async (data) => { sent.push(data); return { data: { id: 'fixture' } }; } }; } };
  if (id === '@/lib/auth/admin') return { verifyAdmin: async () => status ? { response: new Response(null, { status }) } : {} };
  if (id === '@/repositories/storage.repository') return { uploadImage: async () => { uploads++; return 'https://example.test/image'; } };
  if (id === '@/lib/prisma/client') return { prisma: { $transaction: async (fn) => fn({ $executeRaw: async () => 0, $queryRaw: async (sql) => { const s = String(sql); if (s.includes('extract(epoch FROM clock_timestamp())')) return [{ now: Date.now() }]; return [{ count: 0 }]; } }), $executeRaw: async () => 0 } };
  return original.call(this, id, ...args);
};
const contact = require('../src/app/api/contact/route.ts').POST;
const upload = require('../src/app/api/upload/route.ts').POST;
const { heroSchema } = require('../src/validations/hero.validation.ts');
const { aboutSchema } = require('../src/validations/about.validation.ts');
const { certificateSchema } = require('../src/validations/certificate.validation.ts');
const { cvUploadSchema } = require('../src/validations/cv.validation.ts');
const { projectSchema } = require('../src/validations/project.validation.ts');
Module._load = original;
// Never allow network access.
globalThis.fetch = async () => { throw new Error('Unexpected network access'); };
Object.assign(process.env, { RESEND_API_KEY: 'fixture', CONTACT_RECEIVER_EMAIL: 'to@example.test', CONTACT_FROM_EMAIL: 'from@example.test', RATE_LIMIT_HMAC_SECRET: 'a'.repeat(32) });
const sample = { name: '  Ada  ', email: 'ada@example.test', message: ' <b>& </b> ' };
const submit = (body) => contact(new Request('https://example.test/api/contact', { method: 'POST', body }));
for (const [label, value] of Object.entries({ missing: {}, type: { ...sample, name: 5 }, email: { ...sample, email: 'bad' }, length: { ...sample, message: 'a'.repeat(4001) }, header: { ...sample, name: 'Ada\r\nBcc: x' }, whitespace: { ...sample, name: '   ' } })) {
  test(`contact rejects ${label} before email`, async () => {
    const before = sent.length;
    assert.equal((await submit(JSON.stringify(value))).status, 400);
    assert.equal(sent.length, before);
  });
}
test('contact rejects malformed and oversized bodies without sending', async () => {
  const before = sent.length;
  assert.equal((await submit('{')).status, 400);
  assert.equal((await submit(' '.repeat(33000))).status, 413);
  assert.equal(sent.length, before);
});
test('contact trims and escapes content and uses fixed addresses', async () => {
  assert.equal((await submit(JSON.stringify(sample))).status, 200);
  const mail = sent.at(-1);
  assert.equal(mail.from, 'from@example.test');
  assert.deepEqual(mail.to, ['to@example.test']);
  assert.equal(mail.replyTo, sample.email);
  assert.equal(mail.subject, 'New Message from Ada via Portfolio');
  assert.match(mail.html, /&lt;b&gt;&amp; &lt;\/b&gt;/);
});
const image = (name, type, content) => {
  const body = new FormData();
  body.set('file', new File([content], name, { type }));
  return new Request('https://example.test/api/upload', { method: 'POST', headers: { origin: 'https://example.test' }, body });
};
const png = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10);
test('upload authorizes before touching the request', async () => {
  for (status of [401, 403]) assert.equal((await upload(new Proxy({}, { get() { throw Error('body accessed'); } }))).status, status);
  status = undefined;
});
test('upload rejects SVG, extension mismatch, unsupported MIME and bad signature', async () => {
  for (const args of [['a.svg', 'image/svg+xml', '<svg/>'], ['a.jpg', 'image/png', png], ['a.gif', 'image/gif', png], ['a.png', 'image/png', 'not PNG']]) {
    assert.equal((await upload(image(...args))).status, 415);
  }
  assert.equal(uploads, 0);
});
test('image file limit accepts exactly 4 MiB and rejects one byte more', async () => {
  const before = uploads;
  for (const [size, expected] of [[4194304, 200], [4194305, 413]]) {
    const bytes = new Uint8Array(size);
    bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal((await upload(image('test.png', 'image/png', bytes))).status, expected);
  }
  assert.equal(uploads, before + 1);
});

test('multipart limit counts streamed bytes with missing or misleading length', async () => {
  const prefix = Buffer.from('--x\r\nContent-Disposition: form-data; name="file"; filename="a.jpg"\r\nContent-Type: image/jpeg\r\n\r\n');
  const suffix = Buffer.from('\r\n--x\r\nContent-Disposition: form-data; name="padding"\r\n\r\n');
  const end = Buffer.from('\r\n--x--\r\n');
  const before = uploads;
  for (const length of [undefined, '1']) {
    for (const [size, expected] of [[4259840, 200], [4259841, 413]]) {
      const padding = Buffer.alloc(size - prefix.length - suffix.length - end.length - 3, 97);
      const chunks = [prefix, Uint8Array.of(255, 216, 255), suffix, padding, end];
      const body = new ReadableStream({ pull(controller) {
        if (chunks.length) controller.enqueue(chunks.shift());
        else controller.close();
      } });
      const headers = { origin: 'https://example.test', 'content-type': 'multipart/form-data; boundary=x' };
      if (length) headers['content-length'] = length;
      const request = new Request('https://example.test/api/upload', { method: 'POST', headers, body, duplex: 'half' });
      assert.equal((await upload(request)).status, expected);
    }
  }
  assert.equal(uploads, before + 2);
});

test('image upload rejects foreign origin without reading body', async () => {
  const request = { url: 'https://example.test/api/upload', headers: new Headers({ origin: 'https://foreign.test' }), get body() { assert.fail('body read'); } };
  assert.equal((await upload(request)).status, 403);
});
test('upload accepts permitted PNG, JPG/JPEG and WEBP with mocked storage', async () => {
  const before = uploads;
  const jpeg = Uint8Array.of(255, 216, 255, 224);
  const webp = Uint8Array.of(82, 73, 70, 70, 12, 0, 0, 0, 87, 69, 66, 80, 86, 80, 56, 32, 0, 0, 0, 0);
  for (const args of [['a.png', 'image/png', png], ['a.JPG', 'image/jpeg', jpeg], ['a.jpeg', 'image/jpeg', jpeg], ['a.webp', 'image/webp', webp]]) {
    assert.equal((await upload(image(...args))).status, 200);
  }
  assert.equal(uploads, before + 4);
});
test('URL schemas keep supported external URLs and About empty value, reject unsupported schemes', () => {
  const hero = heroSchema.partial();
  const about = aboutSchema.partial();
  assert.equal(hero.safeParse({ githubUrl: 'https://github.com/example' }).success, true);
  assert.equal(about.safeParse({ profileImageUrl: '' }).success, true);
  assert.equal(hero.safeParse({ githubUrl: 'ftp://example.test/repo' }).success, false);
  assert.equal(about.safeParse({ profileImageUrl: 'javascript:void(0)' }).success, false);
  assert.equal(about.safeParse({ profileImageUrl: '/images/portrait.jpg' }).success, true);
  assert.equal(projectSchema.partial().safeParse({ githubUrl: null, demoUrl: undefined }).success, true);
});

test('managed URLs require the exact configured origin and bucket', () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://storage.example.test';
  const root = 'https://storage.example.test/storage/v1/object/public';
  const certificate = certificateSchema.pick({ certificateImageUrl: true });
  assert.equal(certificate.safeParse({ certificateImageUrl: `${root}/certificates/example.png` }).success, true);
  for (const certificateImageUrl of [`${root}/cv/example.png`, `${root}/certificates/%2e%2e/certificates/example.png`, `${root}/certificates/x%2Fy.png`, `${root.replace('.test/', '.test:444/')}/certificates/example.png`]) {
    assert.equal(certificate.safeParse({ certificateImageUrl }).success, false);
  }
  assert.equal(cvUploadSchema.safeParse({ fileName: 'cv.pdf', fileSize: 1, fileUrl: `${root}/cv/cv.pdf` }).success, true);
  assert.equal(cvUploadSchema.safeParse({ fileName: 'cv.pdf', fileSize: 1, fileUrl: 'data:application/pdf,x' }).success, false);
});
