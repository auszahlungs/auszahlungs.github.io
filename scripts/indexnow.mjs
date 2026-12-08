#!/usr/bin/env node
/**
 * Meldet neue, geänderte und entfernte Seiten per IndexNow (Bing, Yandex, Seznam, Naver und andere).
 * Läuft im Deploy-Workflow in zwei Schritten, ohne dass jemand etwas anklicken muss:
 *
 *   1. Im Build-Job, vor der Veröffentlichung:
 *        node scripts/indexnow.mjs --vergleichen
 *      Vergleicht dist/sitemap.xml mit der Sitemap, die gerade online ist. Gemeldet werden Seiten,
 *      die neu sind, deren lastmod sich geändert hat oder die weggefallen sind. Ist die Sitemap online
 *      leer oder fehlt sie (erster Deploy mit eingeschalteter Indexierung), sind es alle Seiten.
 *      Die Liste geht als Job-Output „urls“ an den IndexNow-Job.
 *   2. Im IndexNow-Job, nach der Veröffentlichung:
 *        INDEXNOW_URLS='["https://…"]' node scripts/indexnow.mjs --senden
 *      Meldet die Liste. Mit --alle werden stattdessen alle Seiten der Sitemap gemeldet (Adresse aus
 *      --sitemap oder SITEMAP_URL), von Hand über „Run workflow“, etwa nach einem Domainwechsel.
 *
 * Lokal: --probelauf zeigt nur an, was gemeldet würde; --vorher <Datei oder URL> vergleicht mit einer
 * anderen Sitemap als der Online-Version. Fehler brechen den Deploy nicht ab.
 */
import fs from 'node:fs';

const args = process.argv.slice(2);
const wert = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const probelauf = args.includes('--probelauf');
const heute = (process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date()).toISOString().slice(0, 10);

/** <loc> → <lastmod> (leer, wenn es keinen gibt). */
const eintraege = (xml) =>
  new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] ?? '']));

/** Liest eine Sitemap aus einer Datei oder von einer Adresse. null = gibt es nicht. Wirft bei Netzfehlern. */
async function sitemapHolen(quelle) {
  if (!/^https?:\/\//.test(quelle)) return fs.existsSync(quelle) ? fs.readFileSync(quelle, 'utf8') : null;
  const url = new URL(quelle);
  url.searchParams.set('t', String(Date.now())); // am CDN-Cache vorbei
  const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(20000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Sitemap nicht erreichbar (${res.status}): ${quelle}`);
  return res.text();
}

/** Schritt 1: Liste der zu meldenden Seiten ermitteln und als Job-Output ablegen. */
async function vergleichen() {
  const neu = eintraege(fs.readFileSync('dist/sitemap.xml', 'utf8'));
  let urls = [];
  let grund = 'Die Sitemap ist leer (Indexierung aus).';
  if (neu.size) {
    const start = [...neu.keys()][0]; // Startseite steht in der Sitemap an erster Stelle
    const host = new URL(start).host;
    const quelle = wert('--vorher') ?? `${start}sitemap.xml`;
    try {
      const altXml = await sitemapHolen(quelle);
      const alt = altXml ? eintraege(altXml) : new Map();
      if (!alt.size) {
        urls = [...neu.keys()];
        grund = 'Online gibt es noch keine Sitemap mit Seiten: alle Seiten werden gemeldet.';
      } else {
        const geaendert = [...neu].filter(([loc, lastmod]) => alt.get(loc) !== lastmod).map(([loc]) => loc);
        const entfernt = [...alt.keys()].filter((loc) => !neu.has(loc) && new URL(loc).host === host);
        urls = [...geaendert, ...entfernt];
        grund = `Vergleich mit ${quelle}: ${geaendert.length} neu oder geändert, ${entfernt.length} entfernt.`;
      }
    } catch (e) {
      // Online-Sitemap nicht lesbar: wenigstens die Seiten mit heutigem Datum melden.
      urls = [...neu].filter(([, lastmod]) => lastmod.slice(0, 10) === heute).map(([loc]) => loc);
      grund = `${e.message}. Gemeldet werden die Seiten mit lastmod ${heute}.`;
    }
  }
  console.log(`IndexNow: ${grund}`);
  for (const u of urls) console.log(`  ${u}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `urls=${JSON.stringify(urls)}\n`);
}

/** Schritt 2: Liste an IndexNow senden. */
async function senden() {
  let urls = JSON.parse(process.env.INDEXNOW_URLS || '[]');
  if (args.includes('--alle')) {
    const xml = await sitemapHolen(wert('--sitemap') ?? process.env.SITEMAP_URL ?? 'dist/sitemap.xml');
    urls = [...eintraege(xml ?? '').keys()];
  }
  if (!urls.length) {
    console.log('IndexNow: Keine neuen, geänderten oder entfernten Seiten. Nichts zu melden.');
    if (process.env.GITHUB_ACTIONS) console.log('::notice title=IndexNow::Keine neuen, geänderten oder entfernten Seiten. Nichts zu melden.');
    return;
  }
  const { key } = JSON.parse(fs.readFileSync('src/data/indexnow.json', 'utf8'));
  const { host, origin } = new URL(urls[0]);
  const body = { host, key, keyLocation: `${origin}/${key}.txt`, urlList: urls };
  if (probelauf) {
    console.log(JSON.stringify(body, null, 2));
    return;
  }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const meldung = `IndexNow: ${urls.length} URL(s) gemeldet, Antwort ${res.status}.`;
  console.log(meldung);
  // Ergebnis zusätzlich als Hinweis in der Workflow-Übersicht (sichtbar ohne Log zu öffnen).
  if (process.env.GITHUB_ACTIONS) console.log(`::${res.status < 300 ? 'notice' : 'error'} title=IndexNow::${meldung}`);
  if (res.status >= 300) console.log(await res.text());
}

try {
  if (args.includes('--vergleichen')) await vergleichen();
  else if (args.includes('--senden')) await senden();
  else console.log('Aufruf: node scripts/indexnow.mjs --vergleichen | --senden [--alle --sitemap URL] [--probelauf]');
} catch (e) {
  console.log(`IndexNow: übersprungen (${e.message}).`);
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=IndexNow::übersprungen (${e.message})`);
}
