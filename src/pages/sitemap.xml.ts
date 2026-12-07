import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { seitenLive } from '../lib/pages';
import { INDEXING_ENABLED } from '../consts';
import { absUrl } from '../lib/url';
import { isoDatum } from '../lib/format';
import { DATEN_STAND } from '../lib/score';

// Nur indexierbare Seiten. lastmod = Datum der letzten inhaltlichen Änderung (Frontmatter „aktualisiert“),
// bei der Startseite zusätzlich der Stand der Casino-Daten. Solange INDEXING_ENABLED = false ist, bleibt die Liste leer.
export const GET: APIRoute = async () => {
  const seiten = (await seitenLive()).filter((e) => !e.data.noindex);
  const start = await getEntry('startseite', 'einleitung');
  const ratgeber = await getEntry('startseite', 'ratgeber');
  const startDatum = [start?.data.aktualisiert, ratgeber?.data.aktualisiert, DATEN_STAND]
    .filter((d): d is Date => d instanceof Date)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  // Startseite („Neu im Ratgeber“) und Hub ändern sich mit jedem neuen Artikel.
  const neuester = seiten
    .filter((e) => e.data.typ === 'artikel')
    .reduce((m, e) => (e.data.veroeffentlicht > m ? e.data.veroeffentlicht : m), new Date(0));
  const spaeter = (a: Date, b: Date) => (a > b ? a : b);

  const urls = INDEXING_ENABLED
    ? [
        { loc: absUrl('/'), lastmod: isoDatum(spaeter(startDatum, neuester)) },
        ...seiten.map((e) => ({
          loc: absUrl('/' + e.data.slug + '/'),
          lastmod: isoDatum(e.data.typ === 'hub' ? spaeter(e.data.aktualisiert, neuester) : e.data.aktualisiert),
        })),
      ]
    : [];

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n') +
    (urls.length ? '\n' : '') +
    '</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
