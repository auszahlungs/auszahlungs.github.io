import { withBase } from './paths.mjs';

const BASE = import.meta.env.BASE_URL || '/';
// Adresse kommt nur aus astro.config.mjs (const site), damit ein Domainwechsel eine einzige Änderung ist.
const SITE = String(import.meta.env.SITE).replace(/\/$/, '');

/** Alle internen Links laufen über diese Funktion (Base-Pfad + abschließender Schrägstrich). */
export function url(path = '/'): string {
  return withBase(path, BASE);
}

/** Absolute URL, z. B. für canonical, Open Graph und JSON-LD. */
export function absUrl(path = '/'): string {
  return SITE + url(path);
}

export const SITE_ORIGIN = SITE;
