/* eslint-disable @typescript-eslint/no-require-imports -- Node test runner. */
const test = require('node:test');
const assert = require('node:assert/strict');
require('tsx/cjs');
const { uploadScreenshot, appendFiles } = require('../src/lib/screenshots.ts');
test('late upload success after cancellation is discarded', async () => {
  const controller = new AbortController();
  await assert.rejects(uploadScreenshot(file, controller.signal, async () => {
    controller.abort();
    return Response.json({success:true,data:'https://host/a.png'});
  }), {name:'AbortError'});
});
test('gallery excludes cover, keeps caption order and uses readable fallback', () => {
  const React = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  const {ProjectGalleryImages} = require('../src/features/project/components/ProjectGalleryImages.tsx');
  const render = thumbnail => renderToStaticMarkup(React.createElement(ProjectGalleryImages, {thumbnail,projectTitle:'Demo',images:['cover','First','Second'].map((caption,i)=>({id:String(i),imageUrl:'/'+caption+'.png',caption,displayOrder:i+1}))}));
  const html = render('/cover.png');
  assert.equal((html.match(/<button/g)||[]).length,2);
  assert.ok(html.indexOf('alt="First"') > 0 && html.indexOf('alt="First"') < html.indexOf('alt="Second"'));
  assert.match(render(''), /Demo — Image unavailable/);
});
const file = new File(['x'], 'a.png', {type:'image/png'});
test('append preserves file order and rejects duplicates', () => {
  assert.deepEqual(appendFiles([file], [file, file, new File(['y'], 'b.png')]).map(f=>f.name), ['b.png']);
});
for (const status of [401,403,413]) test(`upload refuses ${status}`, async () => {
  await assert.rejects(uploadScreenshot(file, new AbortController().signal, async () => new Response(JSON.stringify({message:'denied'}),{status})), status===413 ? /4 MiB/ : /denied/);
});
test('cancelled upload cannot return a URL', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(uploadScreenshot(file, controller.signal, async () => Response.json({success:true,data:'https://host/a.png'})), {name:'AbortError'});
});
