/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const chrome = process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
test('marquee spacing, loop, resize and controls', { skip: !fs.existsSync(chrome) }, async () => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'skills-'));
  try {
    const css = await require('postcss')([require('@tailwindcss/postcss')()]).process(fs.readFileSync('src/app/globals.css','utf8'), { from: 'src/app/globals.css' });
    const js = require('esbuild').buildSync({ bundle: true, define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' }, write: false, jsx: 'automatic', logLevel: 'silent', stdin: { resolveDir: process.cwd(), loader: 'jsx', contents: `
      import {createRoot} from 'react-dom/client';
      import {flushSync} from 'react-dom';
      import {SkillMarquee} from './src/features/skill/components/SkillMarquee';
      import {SkillIcon} from './src/features/skill/components/SkillIcon';
      let resize;
      window.ResizeObserver = class extends ResizeObserver {
        constructor(callback) { super(callback); resize = callback; }
      };
      const root=createRoot(document.querySelector('#skills'));
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      (async()=>{ try {
        for(const n of [1,32]) {
          flushSync(()=>root.render(<SkillMarquee key={n}>{Array.from({length:n},(_,i)=><li key={i} className="portfolio-skill-tile"><SkillIcon skillName="React" iconName="react"/><span>{i?'React':'LongTechnologyNameWithoutSpaces'}</span></li>)}</SkillMarquee>));
          const box=document.querySelector('.skill-window'), track=box.firstChild, button=box.nextSibling;
          for(const w of [box.clientWidth, 1440, 393]) {
            box.style.width=w+'px';
            resize();
            check(track.offsetWidth >= w + track.firstChild.offsetWidth, 'coverage at resize callback');
            await new Promise(resolve=>setTimeout(resolve,100));
            check(document.documentElement.scrollWidth <= innerWidth || w > innerWidth, 'page overflow');
            const list=track.firstChild, width=list.getBoundingClientRect().width, gap=parseFloat(getComputedStyle(list).gap);
            const tiles=[...track.querySelectorAll('li')];
            const animation=track.getAnimations()[0];
            for(const phase of [0,.25,.5,.99999,1]) {
              animation.currentTime=phase*animation.effect.getTiming().duration;
              const rects=tiles.map(t=>t.getBoundingClientRect());
              check(rects.every((r,i)=>Math.abs(r.width-72)<.1&&(!i||Math.abs(r.left-rects[i-1].right-gap)<.1)),w+' gap '+width+' '+gap+' '+rects.slice(0,3).map(r=>[r.left,r.width]));
              check(tiles.every(t=>t.scrollWidth<=t.clientWidth),w+' label');
              if(phase===0)check(Math.abs(rects[0].left-box.getBoundingClientRect().left+width)<.1,w+' distance');
            }
            check(width===n*(72+gap),'group width');
            check(track.getBoundingClientRect().width >= w+width,'coverage after resize '+w);
          }
          flushSync(()=>button.click()); check(getComputedStyle(track).animationPlayState==='paused','pause');
          flushSync(()=>button.click()); check(getComputedStyle(track).animationPlayState==='running','resume');
        }
        document.title='PASS';
      } catch(e){document.title=e.message} })();
    ` }}).outputFiles[0].text;
    fs.writeFileSync(path.join(dir,'test.html'), `<style>${css.css}</style><div class="portfolio"><section id="skills"></section></div><script>${js}</script>`);
    const widths = [320,375,390,393,430,768,1440];
    fs.writeFileSync(path.join(dir,'frames.html'), widths.map(w => `<iframe width="${w}" src="test.html" onload="const frame=this; const timer=setInterval(()=>{if(frame.contentDocument.title){frame.after(frame.contentDocument.title);clearInterval(timer)}},20)"></iframe>`).join(''));
    const result = spawnSync(chrome,['--allow-file-access-from-files','--headless','--virtual-time-budget=5000','--disable-gpu','--user-data-dir='+dir+'/profile','--dump-dom',require('node:url').pathToFileURL(path.join(dir,'frames.html')).href],{encoding:'utf8',maxBuffer:12e6});
    assert.deepEqual([...result.stdout.matchAll(/<\/iframe>([^<]*)/g)].map(m=>m[1]), widths.map(()=> 'PASS'));
  } finally { fs.rmSync(dir,{recursive:true,force:true,maxRetries:5}); }
});
