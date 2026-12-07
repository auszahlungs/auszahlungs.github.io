// SEO-Übersicht nach dem Build: node scripts/seo-report.mjs meta | inbound | home | schema
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
const dist = 'dist';
const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f === 'index.html') pages.push(p); } })(dist);
const route = (p) => '/' + path.relative(dist, path.dirname(p)).split(path.sep).join('/') + '/';
const inbound = {}; const inboundCtx = {}; const homeAnchors = [];
const info = [];
for (const p of pages) {
  const r = route(p).replace('//', '/');
  const root = parse(fs.readFileSync(p, 'utf8'));
  const title = root.querySelector('title')?.text ?? '';
  const desc = root.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  const h1 = root.querySelectorAll('h1').length;
  const types = [...fs.readFileSync(p, 'utf8').matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]);
  info.push({ r, title, tl: title.length, dl: desc.length, h1, types: [...new Set(types)].join(',') });
  const ctx = root.querySelector('article.prose') || root.querySelector('.home__guide');
  for (const a of root.querySelectorAll('main a[href^="/"]')) {
    const t = a.getAttribute('href').split('#')[0];
    if (t === r) continue;
    inbound[t] = (inbound[t] || 0) + 1;
    if (ctx && ctx.querySelectorAll('a').includes(a)) inboundCtx[t] = (inboundCtx[t] || 0) + 1;
    if (t === '/' && r !== '/') homeAnchors.push(`${r} → "${a.text.trim()}"`);
  }
}
const mode = process.argv[2];
if (mode === 'meta') for (const i of info.sort((a, b) => a.r.localeCompare(b.r))) console.log(`${i.r.padEnd(38)} T${String(i.tl).padStart(3)} D${String(i.dl).padStart(4)} h1=${i.h1}  ${i.title}`);
if (mode === 'inbound') for (const i of info.sort((a, b) => (inboundCtx[a.r] || 0) - (inboundCtx[b.r] || 0))) console.log(`${i.r.padEnd(38)} main=${inbound[i.r] || 0} kontext=${inboundCtx[i.r] || 0}`);
if (mode === 'home') console.log(homeAnchors.join('\n'));
if (mode === 'schema') for (const i of info) console.log(`${i.r.padEnd(38)} ${i.types}`);
