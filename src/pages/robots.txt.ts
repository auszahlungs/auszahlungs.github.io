import type { APIRoute } from 'astro';
import { absUrl } from '../lib/url';

// Alles erlaubt: Suchmaschinen, KI-Suche und KI-Training. Seiten, die nicht in den Index sollen,
// steuern wir über noindex im HTML (sie müssen dafür crawlbar bleiben).
export const GET: APIRoute = () => {
  const body = [
    '# robots.txt für Auszahlungs-Check',
    '# Stand: 04.12.2026. Keine Sperren: noindex wird per Meta-Tag gesetzt.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absUrl('/sitemap.xml')}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
