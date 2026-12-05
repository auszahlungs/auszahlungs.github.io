import geld from '../data/geldlinks.json';
import { MAIN_SITE_URL, CONTACT_EMAIL } from '../consts';
import {
  rangliste,
  limitText,
  umsatzText,
  DATEN_STAND,
  KRITERIEN,
  STUFEN_DAUER,
  STUFEN_LIMIT,
  STUFEN_UMSATZ,
  LIZENZ_PUNKTE,
  LIZENZ_SONSTIGE,
  type BewerteterCasino,
} from './score';
import { euro, datum } from './format';

export interface GeldLink {
  seite: string;
  text: string;
  typ: string;
  aktiv: boolean;
}

export function geldLink(seite: string): GeldLink | undefined {
  return (geld.links as GeldLink[]).find((l) => l.seite === seite);
}

/**
 * Nachbearbeitung des gerenderten Markdowns:
 * [Text](geld:) wird zum Link auf die Hauptseite, wenn er in geldlinks.json für diese Seite aktiv ist,
 * sonst bleibt nur der Text stehen. <div data-daten="…"></div> wird durch eine Tabelle aus casinos.json ersetzt.
 */
export function verarbeite(html: string, seite: string): string {
  const plan = geldLink(seite);
  let out = html.replace(/<a href="geld:"[^>]*>([\s\S]*?)<\/a>/g, (_m, text: string) =>
    plan && plan.aktiv ? `<a href="${MAIN_SITE_URL}">${text}</a>` : text,
  );
  out = out.replace(/<div data-daten="([a-z-]+)"><\/div>/g, (_m, key: string) => datenTabelle(key));
  out = out.replaceAll(
    '{kontakt}',
    CONTACT_EMAIL ? `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>` : 'eine E-Mail-Adresse, die wir an dieser Stelle in Kürze veröffentlichen',
  );
  return out;
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

interface Spalte {
  titel: string;
  wert: (c: BewerteterCasino) => string | null;
}

const BLOECKE: Record<string, { caption: string; spalten: Spalte[]; filter?: (c: BewerteterCasino) => boolean; sort?: (a: BewerteterCasino, b: BewerteterCasino) => number }> = {
  auszahlungsdauer: {
    caption: 'Bearbeitungszeit der Auszahlung laut Anbieter',
    spalten: [
      { titel: 'Bearbeitung laut Anbieter', wert: (c) => c.bearbeitung },
      { titel: 'Lizenz', wert: (c) => c.lizenz },
    ],
    filter: (c) => c.bearbeitung != null,
    sort: (a, b) => (a.bearbeitungStunden ?? 999) - (b.bearbeitungStunden ?? 999) || a.name.localeCompare(b.name, 'de'),
  },
  limits: {
    caption: 'Auszahlungslimits laut Anbieter',
    spalten: [
      { titel: 'Auszahlungslimit', wert: (c) => limitText(c) },
      { titel: 'Bearbeitung laut Anbieter', wert: (c) => c.bearbeitung },
    ],
    filter: (c) => limitText(c) != null,
  },
  mindestauszahlung: {
    caption: 'Mindestauszahlung laut Anbieter',
    spalten: [
      { titel: 'Mindestauszahlung', wert: (c) => (c.mindestauszahlung != null ? euro(c.mindestauszahlung) : null) },
      { titel: 'Bearbeitung laut Anbieter', wert: (c) => c.bearbeitung },
    ],
    filter: (c) => c.mindestauszahlung != null,
  },
  umsatz: {
    caption: 'Willkommensbonus und Umsatzbedingung laut Anbieter',
    spalten: [
      { titel: 'Willkommensbonus', wert: (c) => c.bonus },
      { titel: 'Umsatz', wert: (c) => umsatzText(c) },
    ],
    filter: (c) => c.bonus != null && c.umsatzBonus != null,
  },
  krypto: {
    caption: 'Casinos mit Krypto-Auszahlung laut Anbieter',
    spalten: [
      { titel: 'Bearbeitung laut Anbieter', wert: (c) => c.bearbeitung },
      { titel: 'Zahlungsmethoden', wert: (c) => c.methoden.join(', ') || null },
    ],
    filter: (c) => c.methoden.some((m) => /krypto|bitcoin|usdt/i.test(m)),
  },
};

/** Bewertungsformel für „Über uns“, direkt aus score.ts erzeugt. */
function methodikHtml(): string {
  const tabellen: { titel: string; spalte: string; zeilen: [string, number][] }[] = [
    { titel: 'Bearbeitungszeit laut Anbieter (40 %)', spalte: 'Angegebene Bearbeitungszeit', zeilen: STUFEN_DAUER.map((x) => [x.label, x.punkte]) },
    { titel: 'Auszahlungslimit (20 %)', spalte: 'Limit, auf einen Monat umgerechnet', zeilen: STUFEN_LIMIT.map((x) => [x.label, x.punkte]) },
    { titel: 'Umsatzbedingung des Willkommensbonus (20 %)', spalte: 'Umsatz des Bonusbetrags', zeilen: STUFEN_UMSATZ.map((x) => [x.label, x.punkte]) },
    { titel: 'Lizenz (20 %)', spalte: 'Lizenzgeber', zeilen: [...LIZENZ_PUNKTE.map((l) => [l.lizenz, l.punkte] as [string, number]), ['andere Lizenz', LIZENZ_SONSTIGE]] },
  ];
  const kriterien = KRITERIEN.map((k) => `<li><strong>${Math.round(k.anteil * 100)} %</strong> ${esc(k.label)}</li>`).join('');
  const tab = tabellen
    .map(
      (t) =>
        `<h3>${esc(t.titel)}</h3><div class="table-scroll" role="region" tabindex="0" aria-label="Tabelle: ${esc(t.titel)}"><table><caption class="sr-only">${esc(t.titel)}</caption><thead><tr><th scope="col">${esc(t.spalte)}</th><th scope="col">Punkte</th></tr></thead><tbody>${t.zeilen
          .map(([l, p]) => `<tr><th scope="row">${esc(l)}</th><td>${p}</td></tr>`)
          .join('')}</tbody></table></div>`,
    )
    .join('');
  return `<h2 id="methodik">So berechnen wir den Auszahlungs-Score</h2>
<p>Der Score reicht von 0 bis 10 und entsteht aus vier Kriterien. Jedes Kriterium bekommt 2 bis 10 Punkte, die wir mit seinem Anteil gewichten:</p>
<ul>${kriterien}</ul>
<p>Fehlt ein Wert oder ist er noch nicht geprüft, zählt das Kriterium mit 0 Punkten. Bei gleichem Score entscheidet die kürzere Bearbeitungszeit. Tages- und Wochenlimits rechnen wir auf einen Monat um (Tag mal 30, Woche mal 4).</p>
${tab}
<p>Die Lizenzpunkte sind eine redaktionelle Einstufung. Sie spiegeln, wie streng die Auflagen der Behörde sind und ob du dich bei Problemen an eine Stelle wenden kannst, die Beschwerden tatsächlich bearbeitet. Ein hoher Score heißt nicht, dass ein Angebot in Deutschland erlaubt ist: Legal ist Online-Glücksspiel hier nur bei Anbietern mit Erlaubnis der GGL.</p>
<p><strong>Rechenbeispiel:</strong> Bearbeitung „bis 24 Stunden“ (8 Punkte), Limit 5.000 € pro Woche, also 20.000 € im Monat (8 Punkte), Umsatz 35-fach (6 Punkte), Lizenz aus Curaçao (6 Punkte). Score: 8 × 0,4 + 8 × 0,2 + 6 × 0,2 + 6 × 0,2 = 7,2.</p>`;
}

/** Tabelle aus den Casino-Daten. Ohne geprüfte Werte wird nichts ausgegeben. */
export function datenTabelle(key: string): string {
  if (key === 'methodik') return methodikHtml();
  const block = BLOECKE[key];
  if (!block) throw new Error(`Unbekannter Datenblock: ${key}`);
  let list = rangliste();
  if (block.filter) list = list.filter(block.filter);
  if (block.sort) list = [...list].sort(block.sort);
  if (list.length === 0) return '';
  const head = `<tr><th scope="col">Casino</th>${block.spalten.map((s) => `<th scope="col">${esc(s.titel)}</th>`).join('')}</tr>`;
  const rows = list
    .map(
      (c) =>
        `<tr><th scope="row">${esc(c.name)}</th>${block.spalten
          .map((s) => `<td>${esc(s.wert(c) ?? 'k. A.')}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  const entwurf = list.some((c) => !c.geprueft);
  return `<figure class="data-table"><div class="table-scroll" role="region" tabindex="0" aria-label="Tabelle: ${esc(block.caption)}"><table class="t-wide"><caption class="sr-only">${esc(block.caption)}</caption><thead>${head}</thead><tbody>${rows}</tbody></table></div><figcaption>Angaben laut Anbieter, Stand: ${datum(DATEN_STAND)}${entwurf ? ' (vorläufig, wird geprüft)' : ''}. Maßgeblich sind die aktuellen AGB des jeweiligen Casinos.</figcaption></figure>`;
}
