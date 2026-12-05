/**
 * Auszahlungs-Score: offene Formel, beschrieben auf /ueber-uns/.
 * Die Seite „Über uns“ liest die Stufen direkt aus dieser Datei, damit Text und Rechnung nie auseinanderlaufen.
 */
import data from '../data/casinos.json';

export type Zeitraum = 'Tag' | 'Woche' | 'Monat' | 'unbegrenzt';

export interface Casino {
  id: string;
  name: string;
  bonus: string | null;
  bonusPaket: boolean;
  umsatzBonus: number | null;
  umsatzFreispiele: number | null;
  bearbeitung: string | null;
  bearbeitungStunden: number | null;
  mindestauszahlung: number | null;
  limit: { betrag: number | null; zeitraum: Zeitraum } | null;
  lizenz: string | null;
  methoden: string[];
  merkmale: string[];
  beschreibung: string | null;
  plus: string[];
  minus: string[];
  geprueft: boolean;
}

export interface Bewertung {
  gesamt: number;
  teile: { dauer: number; limit: number; umsatz: number; lizenz: number };
  fehlend: string[];
}

export type BewerteterCasino = Casino & { bewertung: Bewertung };

export const KRITERIEN = [
  { key: 'dauer', label: 'Bearbeitungszeit der Auszahlung (laut Anbieter)', anteil: 0.4 },
  { key: 'limit', label: 'Auszahlungslimit (auf einen Monat umgerechnet)', anteil: 0.2 },
  { key: 'umsatz', label: 'Umsatzbedingung des Willkommensbonus', anteil: 0.2 },
  { key: 'lizenz', label: 'Lizenz und Beschwerdeweg', anteil: 0.2 },
] as const;

export const STUFEN_DAUER = [
  { max: 1, punkte: 10, label: 'sofort bis 1 Stunde' },
  { max: 24, punkte: 8, label: 'bis 24 Stunden' },
  { max: 48, punkte: 6, label: 'bis 48 Stunden' },
  { max: 72, punkte: 4, label: 'bis 72 Stunden' },
  { max: Infinity, punkte: 2, label: 'länger als 72 Stunden' },
];

export const STUFEN_LIMIT = [
  { min: 50000, punkte: 10, label: 'ab 50.000 € im Monat oder kein Limit' },
  { min: 20000, punkte: 8, label: 'ab 20.000 € im Monat' },
  { min: 10000, punkte: 6, label: 'ab 10.000 € im Monat' },
  { min: 5000, punkte: 4, label: 'ab 5.000 € im Monat' },
  { min: 0, punkte: 2, label: 'unter 5.000 € im Monat' },
];

export const STUFEN_UMSATZ = [
  { max: 25, punkte: 10, label: 'bis 25-fach oder ohne Umsatz' },
  { max: 30, punkte: 8, label: 'bis 30-fach' },
  { max: 35, punkte: 6, label: 'bis 35-fach' },
  { max: 40, punkte: 4, label: 'bis 40-fach' },
  { max: Infinity, punkte: 2, label: 'mehr als 40-fach' },
];

/** Redaktionelle Einstufung: Wie streng sind die Auflagen, wie gut ist der Beschwerdeweg? */
export const LIZENZ_PUNKTE: { lizenz: string; punkte: number }[] = [
  { lizenz: 'GGL (Deutschland)', punkte: 10 },
  { lizenz: 'Malta (MGA)', punkte: 9 },
  { lizenz: 'Estland', punkte: 8 },
  { lizenz: 'Curaçao', punkte: 6 },
  { lizenz: 'Kahnawake', punkte: 5 },
  { lizenz: 'Anjouan', punkte: 4 },
  { lizenz: 'Tobique', punkte: 4 },
  { lizenz: 'Philippinen', punkte: 4 },
];
export const LIZENZ_SONSTIGE = 3;

const MONATSFAKTOR: Record<Zeitraum, number> = { Tag: 30, Woche: 4, Monat: 1, unbegrenzt: Infinity };

export function monatslimit(c: Casino): number | null {
  if (!c.limit) return null;
  if (c.limit.zeitraum === 'unbegrenzt') return Infinity;
  if (c.limit.betrag == null) return null;
  return c.limit.betrag * MONATSFAKTOR[c.limit.zeitraum];
}

export function bewerte(c: Casino): Bewertung {
  const fehlend: string[] = [];

  let dauer = 0;
  if (c.bearbeitungStunden == null) fehlend.push('Bearbeitungszeit');
  else dauer = STUFEN_DAUER.find((s) => c.bearbeitungStunden! <= s.max)!.punkte;

  let limit = 0;
  const ml = monatslimit(c);
  if (ml == null) fehlend.push('Auszahlungslimit');
  else limit = STUFEN_LIMIT.find((s) => ml >= s.min)!.punkte;

  let umsatz = 0;
  if (c.umsatzBonus == null) fehlend.push('Umsatzbedingung');
  else umsatz = STUFEN_UMSATZ.find((s) => c.umsatzBonus! <= s.max)!.punkte;

  let lizenz = 0;
  if (!c.lizenz) fehlend.push('Lizenz');
  else lizenz = LIZENZ_PUNKTE.find((l) => l.lizenz === c.lizenz)?.punkte ?? LIZENZ_SONSTIGE;

  const gesamt = Math.round((dauer * 0.4 + limit * 0.2 + umsatz * 0.2 + lizenz * 0.2) * 10) / 10;
  return { gesamt, teile: { dauer, limit, umsatz, lizenz }, fehlend };
}

export function rangliste(max = Infinity): BewerteterCasino[] {
  const list = (data.casinos as Casino[]).map((c) => ({ ...c, bewertung: bewerte(c) }));
  list.sort(
    (a, b) =>
      b.bewertung.gesamt - a.bewertung.gesamt ||
      (a.bearbeitungStunden ?? 999) - (b.bearbeitungStunden ?? 999) ||
      a.name.localeCompare(b.name, 'de'),
  );
  return list.slice(0, max);
}

export const DATEN_STAND = new Date(data.stand);
export const DATEN_ENTWURF = (data.casinos as Casino[]).some((c) => !c.geprueft);

/** Position auf der Zeitleiste (0–100 %): sofort, 1 Std., 24 Std., 72 Std., 5 Tage. */
export function zeitPosition(stunden: number | null): number | null {
  if (stunden == null) return null;
  if (stunden <= 0) return 5;
  if (stunden <= 1) return 5 + 20 * stunden;
  if (stunden <= 24) return 25 + (Math.log(stunden) / Math.log(24)) * 35;
  if (stunden <= 72) return 60 + ((stunden - 24) / 48) * 25;
  if (stunden <= 120) return 85 + ((stunden - 72) / 48) * 15;
  return 100;
}

export function limitText(c: Casino): string | null {
  if (!c.limit) return null;
  if (c.limit.zeitraum === 'unbegrenzt') return 'kein Limit';
  if (c.limit.betrag == null) return null;
  const betrag = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(c.limit.betrag);
  return `${betrag} pro ${c.limit.zeitraum}`;
}

export function umsatzText(c: Casino): string | null {
  if (c.umsatzBonus == null) return null;
  const fach = (n: number) => (n === 0 ? 'ohne Umsatz' : `${n}-fach`);
  if (c.umsatzBonus === 0 && c.umsatzFreispiele === 0) return 'ohne Umsatz, auch Freispiele';
  const fs = c.umsatzFreispiele != null ? `, Freispiele ${fach(c.umsatzFreispiele)}` : '';
  return `${fach(c.umsatzBonus)}${fs}`;
}
