// Prüft jede Seite in dist/ bei 360 px Breite auf horizontales Scrollen.
// Mit --shots zusätzlich Screenshots der Startseite und eines Artikels (360 und 1280 px) nach screenshots/.
// Browser: CHROME_PATH=/pfad/zu/chrome oder vorher `npx playwright-core install chromium`.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const PORT = 4399;
const shots = process.argv.includes('--shots');
const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push('/' + path.relative('dist', path.dirname(p)).split(path.sep).join('/') + '/');
  }
})('dist');
pages.sort();

const server = await serve('dist', PORT);
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
let fehler = 0;

for (const p of pages.map((x) => x.replace(/^\/\.\//, '/').replace('//', '/'))) {
  await page.goto(`http://localhost:${PORT}${p}`, { waitUntil: 'load' });
  const res = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    const breit = [];
    if (sw > w) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > w + 1 && !el.closest('.table-scroll')) {
          breit.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} (${Math.round(r.right)}px)`);
        }
      }
    }
    return { w, sw, breit: breit.slice(0, 5) };
  });
  if (res.sw > res.w) {
    fehler++;
    console.log(`✗ ${p}: Seite ist ${res.sw}px breit (Viewport ${res.w}px). Zu breit: ${res.breit.join(', ')}`);
  } else {
    console.log(`✓ ${p}`);
  }
}

if (shots) {
  fs.mkdirSync('screenshots', { recursive: true });
  const ziele = process.env.SHOT_PAGES ? process.env.SHOT_PAGES.split(',') : ['/', '/auszahlungsdauer/'];
  for (const width of [360, 1280]) {
    const c = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: width === 360 ? 2 : 1 });
    const pg = await c.newPage();
    for (const ziel of ziele) {
      await pg.goto(`http://localhost:${PORT}${ziel}`, { waitUntil: 'networkidle' });
      await pg.waitForTimeout(1800);
      const name = (ziel === '/' ? 'startseite' : ziel.replaceAll('/', '-').replace(/^-|-$/g, '')) + `-${width}.png`;
      await pg.screenshot({ path: path.join('screenshots', name), fullPage: true });
      console.log(`Screenshot: screenshots/${name}`);
    }
    await c.close();
  }
}

await browser.close();
server.close();
if (fehler) {
  console.log(`\n${fehler} Seite(n) scrollen bei 360 px horizontal.`);
  process.exit(1);
}
console.log(`\nAlle ${pages.length} Seiten ohne horizontales Scrollen bei 360 px.`);
