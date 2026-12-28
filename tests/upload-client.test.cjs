/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readUploadResponse, isImageUploadData } = require('../src/lib/upload-response.ts');

test('non-JSON platform 413 reports the upload limit', async () => {
  await assert.rejects(readUploadResponse(new Response('<html>Too large</html>', { status: 413 }), isImageUploadData, 'Upload failed.'), /4 MiB/);
});

test('invalid image success data is rejected', async () => {
  for (const data of [undefined, '', {}, 'not a URL', 'javascript:alert(1)']) {
    await assert.rejects(readUploadResponse(Response.json({ success: true, data }), isImageUploadData, 'Upload failed.'), /Upload failed/);
  }
  const data = 'https://example.test/image.png';
  assert.equal((await readUploadResponse(Response.json({ success: true, data }), isImageUploadData, 'Upload failed.')).data, data);
});
