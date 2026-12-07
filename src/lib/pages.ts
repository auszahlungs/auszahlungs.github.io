import { getCollection, type CollectionEntry } from 'astro:content';
import { url } from './url';

export type Seite = CollectionEntry<'seiten'>;

/**
 * Redaktionsplan: Seiten mit einem Veröffentlichungsdatum in der Zukunft werden nicht gebaut.
 * Die wöchentliche Neuerstellung (GitHub Actions) schaltet sie am Stichtag automatisch frei.
 * SHOW_DRAFTS=1 zeigt sie trotzdem an (nur für Vorschauen).
 */
export const ZEIGE_ENTWUERFE = process.env.SHOW_DRAFTS === '1';
import { BUILD_DATUM } from './datum';
export { BUILD_DATUM };

export function istLive(e: Seite): boolean {
  return e.data.veroeffentlicht.getTime() <= BUILD_DATUM.getTime();
}

/** Alle Seiten, die in diesem Build erscheinen. */
export async function seitenLive(): Promise<Seite[]> {
  const alle = await getCollection('seiten');
  return ZEIGE_ENTWUERFE ? alle : alle.filter(istLive);
}

/** Pfade geplanter Seiten (mit Base-Pfad), auf die Links noch nicht zeigen dürfen. */
export async function geplantePfade(): Promise<Set<string>> {
  if (ZEIGE_ENTWUERFE) return new Set();
  const alle = await getCollection('seiten');
  return new Set(alle.filter((e) => !istLive(e)).map((e) => url('/' + e.data.slug + '/')));
}

export function pfad(entry: Seite): string {
  return '/' + entry.data.slug + '/';
}

export function ogPfad(slug: string): string {
  return '/og/' + slug + '.jpg';
}

export function brotkrumen(entry: Seite, alle: Seite[]): { name: string; path: string }[] {
  const items = [{ name: 'Startseite', path: '/' }];
  const teile = entry.data.slug.split('/');
  if (teile.length > 1) {
    const eltern = alle.find((e) => e.data.slug === teile[0]);
    if (eltern) items.push({ name: eltern.data.navTitel, path: pfad(eltern) });
  } else if (entry.data.typ === 'artikel') {
    items.push({ name: 'Ratgeber', path: '/ratgeber/' });
  }
  items.push({ name: entry.data.navTitel, path: pfad(entry) });
  return items;
}
