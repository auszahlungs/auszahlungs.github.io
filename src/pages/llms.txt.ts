import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_NAME, SITE_DESCRIPTION } from '../consts';
import { absUrl } from '../lib/url';

// Kurzübersicht für KI-Assistenten (llms.txt): Titel, URL und Beschreibung jeder Seite.
export const GET: APIRoute = async () => {
  const seiten = (await getCollection('seiten')).filter((e) => !e.data.noindex);
  const gruppe = (typ: string) =>
    seiten
      .filter((e) => e.data.typ === typ)
      .map((e) => `- [${e.data.navTitel}](${absUrl('/' + e.data.slug + '/')}): ${e.data.description}`)
      .join('\n');
  const body = `# ${SITE_NAME}\n\n> ${SITE_DESCRIPTION}\n\n## Ratgeber\n\n${gruppe('artikel')}\n\n## Weitere Seiten\n\n${gruppe('hub')}\n${gruppe('seite')}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
