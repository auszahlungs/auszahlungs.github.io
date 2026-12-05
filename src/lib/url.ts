import { withBase } from './paths.mjs';

const BASE = import.meta.env.BASE_URL || '/';
const SITE = (import.meta.env.SITE || 'https://auszahlungs.github.io').replace(/\/$/, '');

/** Alle internen Links laufen über diese Funktion (Base-Pfad + abschließender Schrägstrich). */
export function url(path = '/'): string {
  return withBase(path, BASE);
}

/** Absolute URL, z. B. für canonical, Open Graph und JSON-LD. */
export function absUrl(path = '/'): string {
  return SITE + url(path);
}

export const SITE_ORIGIN = SITE;
