import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { seitenLive } from '../../lib/pages';
import { ogImage } from '../../lib/og';

export async function getStaticPaths() {
  const seiten = await seitenLive();
  const start = await getEntry('startseite', 'einleitung');
  const jahr = String(new Date().getFullYear());
  return [
    { params: { slug: 'startseite' }, props: { title: (start?.data.h1 ?? 'Auszahlungs-Check').replaceAll('{jahr}', jahr), kicker: 'Rangliste und Ratgeber' } },
    ...seiten.map((e) => ({
      params: { slug: e.data.slug },
      props: { title: e.data.h1, kicker: e.data.typ === 'artikel' ? (e.data.cluster ?? 'Ratgeber') : 'Auszahlungs-Check' },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const buffer = await ogImage(props.title as string, props.kicker as string);
  return new Response(new Uint8Array(buffer), { headers: { 'Content-Type': 'image/jpeg' } });
};
