// Prüfskript nach dem Build: SEO-Grundlagen, Links, Textqualität, Links auf die Hauptseite.
// Läuft automatisch mit `npm run build`. Fehler (✗) brechen den Build ab, Hinweise (!) nicht.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

const DIST = 'dist';
const consts = fs.readFileSync('src/consts.ts', 'utf8');
const INDEXING = /export const INDEXING_ENABLED\s*=\s*true/.test(consts);
const MAIN_URL = consts.match(/MAIN_SITE_URL\s*=\s*'([^']+)'/)[1];
const MAIN_HOST = new URL(MAIN_URL).host;
const OWN_HOST = new URL(fs.readFileSync('astro.config.mjs', 'utf8').match(/SITE_URL \|\| '([^']+)'/)[1]).host;
const externProSeite = new Map();
const CONTACT_EMPTY = /CONTACT_EMAIL\s*=\s*''/.test(consts);
const geld = JSON.parse(fs.readFileSync('src/data/geldlinks.json', 'utf8'));
const STICHTAG = process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date();
const linkAktiv = (l) => Boolean(l && (l.aktiv || (l.ab && new Date(l.ab).getTime() <= STICHTAG.getTime())));
const casinos = JSON.parse(fs.readFileSync('src/data/casinos.json', 'utf8'));
const NOINDEX_IMMER = ['/datenschutz/', '/404.html'];

const fehler = [];
const hinweise = [];
const err = (seite, msg) => fehler.push(`✗ ${seite}: ${msg}`);
const warn = (seite, msg) => hinweise.push(`! ${seite}: ${msg}`);

// ---------- Seiten einsammeln ----------
const dateien = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    // Bestätigungsdateien der Search Console (googleXXXX.html) sind keine Seiten
    else if (f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f)) dateien.push(p);
  }
})(DIST);

function seitenPfad(datei) {
  const rel = '/' + path.relative(DIST, datei).split(path.sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
}

const seiten = dateien.map((datei) => {
  const html = fs.readFileSync(datei, 'utf8');
  return { datei, pfad: seitenPfad(datei), html, root: parse(html) };
});
const pfade = new Set(seiten.map((s) => s.pfad));

const canonicalBase = (() => {
  const home = seiten.find((s) => s.pfad === '/');
  const c = home?.root.querySelector('link[rel="canonical"]')?.getAttribute('href');
  return c ? c.replace(/\/$/, '') : '';
})();

const sichtbarerText = (el) =>
  el ? el.structuredText.replace(/\s+/g, ' ').trim() : '';
const woerter = (text) => (text.match(/[A-Za-zÄÖÜäöüß0-9][\wÄÖÜäöüß.,%€-]*/g) || []).length;

const titles = new Map();
const descriptions = new Map();
const bericht = [];

for (const s of seiten) {
  const { root, pfad } = s;
  const ist404 = pfad === '/404.html';
  const istHome = pfad === '/';
  const dauerhaftNoindex = NOINDEX_IMMER.includes(pfad);

  // Sprache, H1, Title, Description
  if (root.querySelector('html')?.getAttribute('lang') !== 'de') err(pfad, 'lang="de" fehlt');
  const h1 = root.querySelectorAll('h1');
  if (h1.length !== 1) err(pfad, `${h1.length} H1 statt genau einer`);
  const title = root.querySelector('title')?.text.trim() ?? '';
  const desc = root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? '';
  if (!title) err(pfad, 'title fehlt');
  else if (title.length > 60) err(pfad, `title zu lang (${title.length} > 60): ${title}`);
  if (!desc) err(pfad, 'description fehlt');
  else if (desc.length > 155) err(pfad, `description zu lang (${desc.length} > 155)`);
  else if (desc.length < 70) warn(pfad, `description kurz (${desc.length} Zeichen)`);
  if (titles.has(title)) err(pfad, `title doppelt (auch ${titles.get(title)})`);
  titles.set(title, pfad);
  if (descriptions.has(desc)) err(pfad, `description doppelt (auch ${descriptions.get(desc)})`);
  descriptions.set(desc, pfad);

  // Robots und canonical
  const robots = root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '';
  const sollIndex = INDEXING && !dauerhaftNoindex;
  if (sollIndex && !robots.startsWith('index')) err(pfad, `robots sollte index sein, ist „${robots}“`);
  if (!sollIndex && !robots.startsWith('noindex')) err(pfad, `robots sollte noindex sein, ist „${robots}“`);
  const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (!dauerhaftNoindex) {
    if (!canonical) err(pfad, 'canonical fehlt');
    else if (canonical !== canonicalBase + pfad) err(pfad, `canonical zeigt auf ${canonical}`);
  }

  // Open Graph
  const og = root.querySelector('meta[property="og:image"]')?.getAttribute('content');
  if (!og) err(pfad, 'og:image fehlt');
  else {
    const ogPfad = new URL(og).pathname;
    if (!fs.existsSync(path.join(DIST, ogPfad))) err(pfad, `og:image-Datei fehlt: ${ogPfad}`);
  }

  // JSON-LD
  const typen = new Set();
  for (const sc of root.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(sc.text);
      for (const n of data['@graph'] ?? [data]) typen.add(n['@type']);
    } catch {
      err(pfad, 'JSON-LD ist kein gültiges JSON');
    }
  }
  const istArtikel = root.querySelector('meta[property="og:type"]')?.getAttribute('content') === 'article';
  if (istHome) for (const t of ['Organization', 'WebSite']) if (!typen.has(t)) err(pfad, `JSON-LD ${t} fehlt`);
  if (istArtikel) for (const t of ['Article', 'BreadcrumbList']) if (!typen.has(t)) err(pfad, `JSON-LD ${t} fehlt`);
  if (!istHome && !ist404 && !typen.has('BreadcrumbList')) err(pfad, 'JSON-LD BreadcrumbList fehlt');
  const hatFaq = !!root.querySelector('section.faq');
  if (hatFaq && !typen.has('FAQPage')) err(pfad, 'FAQ sichtbar, aber JSON-LD FAQPage fehlt');
  if (!istHome && !ist404 && !root.querySelector('nav.breadcrumbs')) err(pfad, 'Brotkrumen fehlen');

  // Links
  const main = root.querySelector('main');
  for (const a of root.querySelectorAll('a')) {
    const href = a.getAttribute('href') ?? '';
    let ziel = null;
    if (href.startsWith('/')) ziel = href;
    else if (canonicalBase && href.startsWith(canonicalBase)) ziel = href.slice(canonicalBase.length) || '/';
    if (ziel === null) continue;
    const [zp, frag] = ziel.split('#');
    const zielPfad = zp || pfad;
    if (!pfade.has(zielPfad) && !fs.existsSync(path.join(DIST, zielPfad))) {
      err(pfad, `defekter interner Link: ${href}`);
      continue;
    }
    if (frag) {
      const zs = seiten.find((x) => x.pfad === zielPfad);
      if (zs && !zs.root.querySelector(`[id="${frag}"]`)) err(pfad, `Sprungziel fehlt: ${href}`);
    }
    if (zp && !zp.endsWith('/') && !/\.[a-z0-9]+$/i.test(zp)) warn(pfad, `Link ohne abschließenden Schrägstrich: ${href}`);
  }

  // Links auf die Hauptseite
  const alleGeld = root.querySelectorAll('a').filter((a) => {
    try {
      return new URL(a.getAttribute('href') ?? '', 'https://x.invalid').host === MAIN_HOST;
    } catch {
      return false;
    }
  });
  // Nur Textlinks laut Plan: keine Buttons, keine Links im Rahmen der Seite.
  const kontext = alleGeld;
  for (const a of alleGeld) {
    if (/\bbtn\b/.test(a.getAttribute('class') ?? '')) err(pfad, 'Button-Link zur Hauptseite (erlaubt sind nur die geplanten Textlinks)');
    let p = a.parentNode;
    while (p) {
      if (['header', 'footer', 'nav'].includes(p.rawTagName)) err(pfad, `Link zur Hauptseite in <${p.rawTagName}>`);
      p = p.parentNode;
    }
    const rel = a.getAttribute('rel') ?? '';
    if (/nofollow|sponsored|ugc/.test(rel)) err(pfad, `Link zur Hauptseite mit rel="${rel}"`);
  }
  const plan = geld.links.find((l) => l.seite === pfad);
  if (linkAktiv(plan)) {
    if (kontext.length !== 1) err(pfad, `${kontext.length} Textlinks zur Hauptseite, geplant ist genau 1`);
    else {
      const a = kontext[0];
      if (a.text.trim() !== plan.text) err(pfad, `Linktext „${a.text.trim()}“ statt „${plan.text}“`);
      if (a.getAttribute('href') !== geld.ziel) err(pfad, `Linkziel ${a.getAttribute('href')} statt ${geld.ziel}`);
      const text = sichtbarerText(main);
      const pos = text.indexOf(plan.text);
      if (pos > text.length / 2) warn(pfad, 'Textlink zur Hauptseite steht in der zweiten Hälfte');
    }
  } else if (kontext.length) {
    err(pfad, `${kontext.length} Textlink(s) zur Hauptseite, laut Plan keiner aktiv`);
  }
  if (plan && !linkAktiv(plan) && !sichtbarerText(main).includes(plan.text)) {
    warn(pfad, `geplanter Linktext „${plan.text}“ steht nicht im Text`);
  }

  // Externe Links: Auf Seiten mit Link zur Hauptseite gibt es keine weiteren externen Links (auch nicht im Rahmen).
  const extern = root.querySelectorAll('a[href^="http"]').filter((a) => {
    try {
      const host = new URL(a.getAttribute('href')).host;
      return host !== MAIN_HOST && host !== OWN_HOST;
    } catch {
      return false;
    }
  });
  if (alleGeld.length && extern.length) {
    err(pfad, `Seite mit Link zur Hauptseite hat ${extern.length} weitere externe(n) Link(s): ${[...new Set(extern.map((a) => new URL(a.getAttribute('href')).host))].join(', ')}`);
  }
  externProSeite.set(pfad, { anzahl: extern.length, geld: alleGeld.length, artikel: istArtikel });

  // Textqualität
  const text = sichtbarerText(root.querySelector('body'));
  if (/[Ѐ-ӿ]/.test(s.html)) err(pfad, 'kyrillische Zeichen im HTML');
  const doppelpunkt = text.match(/[^.]\.\.(?!\.)/g);
  if (doppelpunkt) err(pfad, `doppelter Punkt im Text: „${doppelpunkt[0]}“`);
  if (/\b(TODO|Lorem ipsum|undefined|NaN)\b/.test(text)) err(pfad, 'Platzhalter im Text (TODO, Lorem, undefined oder NaN)');

  // Tabellen
  for (const t of root.querySelectorAll('table')) {
    if (!t.querySelector('caption')) err(pfad, 'Tabelle ohne caption');
    for (const tr of t.querySelectorAll('tbody tr')) {
      if (!tr.querySelector('th[scope="row"]')) {
        err(pfad, 'Tabellenzeile ohne th scope="row"');
        break;
      }
    }
  }
  for (const img of root.querySelectorAll('img')) if (!img.hasAttribute('alt')) err(pfad, 'Bild ohne alt');

  // Überschriften-Hierarchie: keine Ebene überspringen (z. B. H2 → H4)
  if (main) {
    let vorher = 1;
    for (const h of main.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      const ebene = Number(h.rawTagName.slice(1));
      if (ebene > vorher + 1) {
        err(pfad, `Überschrift springt von H${vorher} auf H${ebene}: „${h.text.trim().slice(0, 50)}“`);
        break;
      }
      vorher = ebene;
    }
  }

  // Wortzahl und interne Verlinkung
  let wc = 0;
  if (istArtikel) {
    const teile = [root.querySelector('section.keyfacts'), root.querySelector('article.prose'), root.querySelector('section.faq')];
    wc = teile.reduce((n, el) => n + woerter(sichtbarerText(el)), 0);
    if (wc < 1200) err(pfad, `nur ${wc} Wörter (Artikel mindestens 1.200)`);
    if (wc > 2000) warn(pfad, `${wc} Wörter (Richtwert höchstens 2.000)`);
    const body = root.querySelector('article.prose');
    const ziele = new Set(
      body.querySelectorAll('a').map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('/')).map((h) => h.split('#')[0]),
    );
    const nachbarn = [...ziele].filter((z) => z !== '/' && z !== pfad);
    // Spielerschutz-Themen (ohneRangliste: true im Frontmatter) verweisen bewusst nicht auf die Rangliste.
    if (body.hasAttribute('data-ohne-rangliste')) {
      if (ziele.has('/')) err(pfad, 'Link zur Rangliste in einem Artikel mit ohneRangliste: true');
    } else if (!ziele.has('/')) err(pfad, 'kein Link zur Startseite im Artikeltext');
    if (nachbarn.length < 2) err(pfad, `nur ${nachbarn.length} Links auf andere Artikel im Text (mindestens 2)`);
    if (!root.querySelector('time[datetime]')) err(pfad, 'Aktualisierungsdatum fehlt');
    if (!root.querySelector('table') && !root.querySelector('article.prose ol')) err(pfad, 'weder Tabelle noch nummerierte Liste');
    if (!hatFaq) err(pfad, 'FAQ fehlt');
    const fragen = root.querySelectorAll('section.faq details').length;
    if (hatFaq && (fragen < 3 || fragen > 5)) err(pfad, `${fragen} FAQ-Fragen (vorgesehen sind 3 bis 5)`);
  } else {
    wc = woerter(sichtbarerText(main));
    if (istHome && (wc < 2500 || wc > 3500)) {
      (INDEXING ? err : warn)(pfad, `${wc} Wörter auf der Startseite (Ziel 2.500 bis 3.500)`);
    }
  }
  bericht.push({ pfad, wc, title: title.length, desc: desc.length, geld: kontext.length });
}

// ---------- Sitemap ----------
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(canonicalBase.length));
if (INDEXING) {
  for (const l of locs) if (!pfade.has(l)) err('sitemap.xml', `URL ohne Seite: ${l}`);
  for (const s of seiten) {
    if (!NOINDEX_IMMER.includes(s.pfad) && !locs.includes(s.pfad)) err('sitemap.xml', `Seite fehlt: ${s.pfad}`);
  }
  for (const n of NOINDEX_IMMER) if (locs.includes(n)) err('sitemap.xml', `noindex-Seite gelistet: ${n}`);
} else if (locs.length) {
  err('sitemap.xml', 'enthält URLs, obwohl INDEXING_ENABLED = false');
}

// ---------- RSS-Feed und IndexNow ----------
const rss = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
const rssLinks = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1].slice(canonicalBase.length));
if (!rss.includes('<rss version="2.0"')) err('rss.xml', 'kein gültiger RSS-2.0-Feed');
if (INDEXING) {
  if (!rssLinks.length) err('rss.xml', 'keine Artikel im Feed');
  for (const l of rssLinks) if (!pfade.has(l)) err('rss.xml', `Eintrag ohne Seite: ${l}`);
} else if (rssLinks.length) {
  err('rss.xml', 'enthält Artikel, obwohl INDEXING_ENABLED = false');
}
const indexnowKey = JSON.parse(fs.readFileSync('src/data/indexnow.json', 'utf8')).key;
const keyDatei = path.join(DIST, `${indexnowKey}.txt`);
if (!fs.existsSync(keyDatei) || fs.readFileSync(keyDatei, 'utf8').trim() !== indexnowKey) {
  err('IndexNow', `Schlüsseldatei ${indexnowKey}.txt fehlt oder passt nicht`);
}

// ---------- Daten ----------
const ungeprueft = casinos.casinos.filter((c) => !c.geprueft).map((c) => c.name);
if (ungeprueft.length) {
  (INDEXING ? err : warn)('casinos.json', `${ungeprueft.length} Casinos mit ungeprüften Daten: ${ungeprueft.join(', ')}`);
}
if (CONTACT_EMPTY) warn('consts.ts', 'CONTACT_EMAIL ist leer (Datenschutz und Über uns zeigen „Adresse folgt“)');
for (const l of geld.links) {
  if (!pfade.has(l.seite)) warn('geldlinks.json', `Seite ${l.seite} ist in diesem Build nicht enthalten (geplant oder fehlt)`);
}

// ---------- Ausgabe ----------
console.log('\nSeite'.padEnd(42) + 'Wörter  Title  Descr.  Links Hauptseite');
for (const b of bericht.sort((a, c) => a.pfad.localeCompare(c.pfad))) {
  console.log(b.pfad.padEnd(41) + String(b.wc).padStart(6) + String(b.title).padStart(7) + String(b.desc).padStart(8) + String(b.geld).padStart(10));
}
console.log(`\nIndexierung: ${INDEXING ? 'AN' : 'AUS (noindex auf allen Seiten)'} · aktive Textlinks: ${geld.links.filter(linkAktiv).length} von ${geld.links.length}`);
// Gewünscht: ein paar Artikel ganz ohne externe Links, die übrigen ohne Link zur Hauptseite verweisen auf Fachquellen.
const geldSeiten = new Set(geld.links.map((l) => l.seite));
const ohneExtern = [...externProSeite].filter(([p, v]) => v.artikel && v.anzahl === 0 && !geldSeiten.has(p)).map(([p]) => p);
console.log(`Artikel ohne externe Links: ${ohneExtern.length}${ohneExtern.length ? ' (' + ohneExtern.join(', ') + ')' : ''}`);
if (ohneExtern.length > 3) warn('Links', `${ohneExtern.length} Artikel ohne externe Links, gewünscht sind etwa zwei`);
if (hinweise.length) console.log('\nHinweise:\n' + hinweise.join('\n'));
if (fehler.length) {
  console.log('\nFehler:\n' + fehler.join('\n'));
  console.log(`\n${fehler.length} Fehler. Build abgebrochen.`);
  process.exit(1);
}
console.log(`\nPrüfung bestanden: ${seiten.length} Seiten, keine Fehler.`);
