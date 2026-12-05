const LOCALE = 'de-DE';

/** 1500 → „1.500 €“, 37.5 → „37,50 €“ */
export function euro(value: number): string {
  const hasCents = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(value);
}

/** 8.4 → „8,4“ */
export function zahl(value: number, digits = 1): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** → „4. Dezember 2026“ */
export function datum(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(date);
}

/** → „Dezember 2026“ */
export function monatJahr(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(date);
}

/** → „2026-12-04“ */
export function isoDatum(date: Date): string {
  return date.toISOString().slice(0, 10);
}
