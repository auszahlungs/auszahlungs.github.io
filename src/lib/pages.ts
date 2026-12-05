import type { CollectionEntry } from 'astro:content';

export type Seite = CollectionEntry<'seiten'>;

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
