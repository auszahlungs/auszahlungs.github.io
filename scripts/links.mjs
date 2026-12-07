import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';
// Übersicht aller externen Links im Build: node scripts/links.mjs (Seiten) · lang (mit Links) · domains (nach Domain)
const dist = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'dist');
const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f === 'index.html') pages.push(p); } })(dist);
const own = /^https?:\/\/(auszahlungs\.github\.io|localhost)/;
const proSeite = {};
const domains = {};
for (const p of pages.sort()) {
  const route = '/' + path.relative(dist, path.dirname(p)).replace(/\\/g, '/') + (p === path.join(dist, 'index.html') ? '' : '/');
  const root = parse(fs.readFileSync(p, 'utf8'));
  const main = root.querySelector('main');
  const links = root.querySelectorAll('a[href^="http"]').filter((a) => !own.test(a.getAttribute('href')));
  const out = links.map((a) => {
    const href = a.getAttribute('href');
    const inMain = main && main.querySelectorAll('a').includes(a);
    const host = new URL(href).hostname.replace(/^www\./, '');
    domains[host] = (domains[host] || 0) + 1;
    return `${inMain ? 'main' : 'rahmen'} ${host} rel=${a.getAttribute('rel') || '-'} "${a.text.trim().slice(0, 50)}"`;
  });
  proSeite[route.replace('//', '/')] = out;
}
const mode = process.argv[2] || 'kurz';
if (mode === 'domains') console.log(Object.entries(domains).sort((a, b) => b[1] - a[1]).map(([d, n]) => `${n}\t${d}`).join('\n'));
else for (const [r, l] of Object.entries(proSeite)) console.log(`${r}  [${l.length}]` + (mode === 'lang' ? '\n   ' + l.join('\n   ') : ''));
