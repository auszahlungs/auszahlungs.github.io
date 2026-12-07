import type { APIRoute } from 'astro';
import { seitenLive } from '../lib/pages';
import { INDEXING_ENABLED, SITE_NAME } from '../consts';
import { absUrl } from '../lib/url';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// RSS-Feed der Ratgeberartikel, neueste zuerst. Wie die Sitemap leer, solange INDEXING_ENABLED = false ist.
export const GET: APIRoute = async () => {
  const artikel = INDEXING_ENABLED
    ? (await seitenLive())
        .filter((e) => e.data.typ === 'artikel' && !e.data.noindex)
        .sort((a, b) => b.data.veroeffentlicht.getTime() - a.data.veroeffentlicht.getTime())
        .slice(0, 30)
    : [];
  const items = artikel.map((e) => {
    const link = absUrl('/' + e.data.slug + '/');
    return [
      '    <item>',
      `      <title>${esc(e.data.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${e.data.veroeffentlicht.toUTCString()}</pubDate>`,
      `      <description>${esc(e.data.description)}</description>`,
      '    </item>',
    ].join('\n');
  });
  const neuestes = artikel[0]?.data.veroeffentlicht;
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${esc(SITE_NAME)}: Ratgeber zu Casino-Auszahlungen</title>`,
    `    <link>${absUrl('/')}</link>`,
    '    <description>Neue Ratgeber zu Casino-Auszahlungen: Dauer, Limits, Zahlungsmethoden und was hilft, wenn es hakt.</description>',
    '    <language>de-DE</language>',
    `    <atom:link href="${absUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>`,
    ...(neuestes ? [`    <lastBuildDate>${neuestes.toUTCString()}</lastBuildDate>`] : []),
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
