import geld from '../data/geldlinks.json';
import { MAIN_SITE_URL, CONTACT_EMAIL, MAX_CASINOS } from '../consts';
import { iconSvg } from './icons';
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
import { trackerHtml } from './tracker';
import { url } from './url';
import { BUILD_DATUM } from './datum';

export interface GeldLink {
  seite: string;
  text: string;
  typ: string;
  aktiv: boolean;
  /** ISO-Datum, ab dem der Link automatisch aktiv ist */
  ab?: string | null;
}

/** Ein Textlink ist aktiv, wenn er von Hand eingeschaltet ist oder sein Datum erreicht ist. */
export function istAktiv(l: GeldLink | undefined): boolean {
  if (!l) return false;
  return l.aktiv || (!!l.ab && new Date(l.ab).getTime() <= BUILD_DATUM.getTime());
}

export function geldLink(seite: string): GeldLink | undefined {
  return (geld.links as GeldLink[]).find((l) => l.seite === seite);
}

/**
 * Nachbearbeitung des gerenderten Markdowns:
 * [Text](geld:) wird zum Link auf die Hauptseite, wenn er in geldlinks.json für diese Seite aktiv ist,
 * sonst bleibt nur der Text stehen. <div data-daten="…"></div> wird durch eine Tabelle aus casinos.json ersetzt.
 */
export function verarbeite(html: string, seite: string, geplant: Set<string> = new Set()): string {
  const plan = geldLink(seite);
  // <span data-wenn="/pfad/">…</span>: Satz erscheint erst, wenn die genannte Seite veröffentlicht ist.
  html = html.replace(/<span data-wenn="([^"]+)">([\s\S]*?)<\/span>/g, (_m, ziel: string, inhalt: string) =>
    geplant.has(url(ziel)) ? '' : inhalt,
  );
  // <span data-bis="2027-01-02">…</span>: Satz erscheint nur in Builds vor diesem Datum (z. B. Feiertagshinweise).
  html = html.replace(/<span data-bis="(\d{4}-\d{2}-\d{2})">([\s\S]*?)<\/span>/g, (_m, bis: string, inhalt: string) =>
    BUILD_DATUM.getTime() < new Date(bis).getTime() ? inhalt : '',
  );
  html = html.replace(/<p>\s*<\/p>/g, '');
  // Datenblöcke zuerst einsetzen, damit auch ihre Links auf geplante Seiten unten entschärft werden.
  html = html.replace(/<div data-daten="([a-z-]+)"><\/div>/g, (_m, key: string) => datenTabelle(key));
  // Links auf noch nicht veröffentlichte Seiten bleiben bis zum Stichtag reiner Text.
  if (geplant.size) {
    html = html.replace(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, href: string, text: string) =>
      geplant.has(href.split('#')[0]) ? text : m,
    );
  }
  let out = html.replace(/<a href="geld:"[^>]*>([\s\S]*?)<\/a>/g, (_m, text: string) =>
    istAktiv(plan) ? `<a href="${MAIN_SITE_URL}">${text}</a>` : text,
  );
  out = out.replace(/<div data-rechner="umsatz"><\/div>/g, () => umsatzRechner());
  out = out.replace(/<div data-rechner="ankunft"><\/div>/g, () => ankunftRechner());
  out = out.replaceAll(
    '{kontakt}',
    CONTACT_EMAIL ? `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>` : 'eine E-Mail-Adresse, die wir an dieser Stelle in Kürze veröffentlichen',
  );
  return out;
}

/** Umsatzrechner: Formular mit Beispielwerten; das Skript in UmsatzRechnerSkript.astro rechnet live nach. */
export function umsatzRechner(): string {
  const v = { einzahlung: 100, bonus: 100, faktor: 35, einsatz: 1, maxEinsatz: 5, frist: 7, gewichtung: 100, rtp: 96 };
  const umsatz = v.bonus * v.faktor;
  const gesetzt = (umsatz * 100) / v.gewichtung;
  const runden = Math.ceil(gesetzt / v.einsatz);
  const proTag = Math.ceil(runden / v.frist);
  const verlust = (gesetzt * (100 - v.rtp)) / 100;
  const rest = v.bonus - verlust;
  const zahl = (n: number) => new Intl.NumberFormat('de-DE').format(n);
  const eur = (x: number) => (x < 0 ? '−' + euro(-x) : euro(x));
  const dauer = (min: number) => (min >= 60 ? `${zahl(Math.floor(min / 60))} Std. ${min % 60} Min.` : `${min} Min.`);
  const feld = (name: string, label: string, wert: number, einheit: string) =>
    `<label class="feld"><span class="feld__label">${label}</span><span class="feld__eingabe"><input name="${name}" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="${String(wert).replace('.', ',')}"><span class="feld__einheit" aria-hidden="true">${einheit}</span></span></label>`;
  const zeile = (key: string, label: string, wert: string) => `<div><dt>${label}</dt><dd data-aus="${key}">${wert}</dd></div>`;
  const hinweis = `${rest < 0 ? 'Rechnerisch kostet das Durchspielen mehr, als der Bonus bringt.' : 'Rechnerisch bleibt nach dem Durchspielen ein Teil des Bonus übrig, wenn das Guthaben nicht vorher aufgebraucht ist.'} Bei 10 Runden pro Minute sind das etwa ${dauer(Math.round(runden / 10))} Spielzeit, rund ${dauer(Math.round(proTag / 10))} pro Tag.`;
  return `<form class="rechner" id="umsatzrechner" aria-labelledby="umsatzrechner-titel">
<h3 id="umsatzrechner-titel" class="rechner__titel">Umsatzrechner</h3>
<p class="rechner__intro">Trag die Werte aus deinen Bonusbedingungen ein. Der Rechner zeigt, wie viel du einsetzen musst, wie lange das dauert und was das Durchspielen im Durchschnitt kostet.</p>
<div class="rechner__felder">
${feld('einzahlung', 'Einzahlung in Euro', v.einzahlung, '€')}
${feld('bonus', 'Bonus in Euro', v.bonus, '€')}
${feld('faktor', 'Umsatzfaktor', v.faktor, '×')}
<label class="feld"><span class="feld__label">Umsatz gilt für</span><span class="feld__eingabe"><select name="basis"><option value="bonus" selected>den Bonus</option><option value="beides">Bonus und Einzahlung</option></select><span class="feld__einheit" aria-hidden="true"></span></span></label>
${feld('einsatz', 'Einsatz pro Runde in Euro', v.einsatz, '€')}
${feld('maxeinsatz', 'Maximaleinsatz laut Bedingungen', v.maxEinsatz, '€')}
${feld('frist', 'Frist in Tagen', v.frist, '')}
${feld('gewichtung', 'Spielgewichtung in Prozent', v.gewichtung, '%')}
${feld('rtp', 'Auszahlungsquote in Prozent', v.rtp, '%')}
</div>
<dl class="rechner__ergebnis">
${zeile('umsatz', 'Nötiger Umsatz', eur(umsatz))}
${zeile('gesetzt', 'Einsätze bei deiner Spielgewichtung', eur(gesetzt))}
${zeile('runden', 'Runden insgesamt', zahl(runden))}
${zeile('protag', 'Runden pro Tag in der Frist', zahl(proTag))}
${zeile('verlust', 'Rechnerischer Verlust beim Durchspielen', eur(verlust))}
${zeile('wert', 'Bonus minus rechnerischer Verlust', eur(rest)).replace('<div>', `<div class="${rest < 0 ? 'ist-negativ' : 'ist-positiv'}" data-vorzeichen>`)}
</dl>
<div class="gegenueber" aria-hidden="true">
<p class="gegenueber__zeile"><span class="gegenueber__label">Bonus</span><span class="gegenueber__balken"><span class="gegenueber__fuellung gegenueber__fuellung--bonus" data-balken="bonus" style="--w:${Math.round((v.bonus / Math.max(v.bonus, verlust, 1)) * 100)}%"></span></span></p>
<p class="gegenueber__zeile"><span class="gegenueber__label">Rechnerischer Verlust</span><span class="gegenueber__balken"><span class="gegenueber__fuellung gegenueber__fuellung--verlust" data-balken="verlust" style="--w:${Math.round((verlust / Math.max(v.bonus, verlust, 1)) * 100)}%"></span></span></p>
</div>
<p class="rechner__warnung" data-aus="warnung" role="alert" hidden></p>
<p class="rechner__hinweis" data-aus="hinweis" aria-live="polite">${hinweis}</p>
<p class="rechner__fussnote">Durchschnittswerte über sehr viele Runden, keine Vorhersage. Eine Gewinnobergrenze und ausgeschlossene Spiele berücksichtigt der Rechner nicht. Deine Eingaben bleiben in deinem Browser und werden weder gespeichert noch übertragen.</p>
</form>`;
}

/** Auszahlungsrechner: späteste Ankunft einer Auszahlung. Das Skript in AnkunftRechnerSkript.astro rechnet. */
export function ankunftRechner(): string {
  const option = (wert: string, text: string, gewaehlt = false) => `<option value="${wert}"${gewaehlt ? ' selected' : ''}>${text}</option>`;
  return `<form class="rechner" id="ankunftsrechner" aria-labelledby="ankunftsrechner-titel">
<h3 id="ankunftsrechner-titel" class="rechner__titel">Wann ist mein Geld da?</h3>
<p class="rechner__intro">Trag ein, wann du die Auszahlung beantragt hast, wie lange das Casino laut AGB bearbeitet und welche Methode du nutzt.</p>
<div class="rechner__felder">
<label class="feld"><span class="feld__label">Antrag am</span><span class="feld__eingabe"><input name="datum" type="date" required></span></label>
<label class="feld"><span class="feld__label">Uhrzeit</span><span class="feld__eingabe"><input name="zeit" type="time" value="18:00"></span></label>
<label class="feld"><span class="feld__label">Bearbeitung laut Casino</span><span class="feld__eingabe"><select name="bearbeitung">${option('sofort', 'sofort')}${option('h24', 'bis 24 Stunden', true)}${option('h48', 'bis 48 Stunden')}${option('h72', 'bis 72 Stunden')}${option('w3', 'bis 3 Werktage')}${option('w5', 'bis 5 Werktage')}</select></span></label>
<label class="feld"><span class="feld__label">Auszahlungsmethode</span><span class="feld__eingabe"><select name="methode">${option('krypto', 'Kryptowährung')}${option('ewallet', 'E-Wallet')}${option('echtzeit', 'SEPA-Echtzeitüberweisung')}${option('sepa', 'SEPA-Überweisung', true)}${option('karte', 'Kredit- oder Debitkarte')}${option('ausland', 'Auslandsüberweisung')}</select></span></label>
<label class="feld feld--check"><input name="wochenende" type="checkbox"><span>Das Casino bearbeitet auch am Wochenende</span></label>
</div>
<ol class="zeitstrahl" aria-hidden="true" hidden>
<li class="zeitstrahl__punkt"><span class="zeitstrahl__titel">Antrag</span><span class="zeitstrahl__datum" data-aus="z-antrag"></span></li>
<li class="zeitstrahl__punkt"><span class="zeitstrahl__titel">Freigabe</span><span class="zeitstrahl__datum" data-aus="z-freigabe"></span></li>
<li class="zeitstrahl__punkt"><span class="zeitstrahl__titel">Geld da</span><span class="zeitstrahl__datum" data-aus="z-ankunft"></span></li>
</ol>
<dl class="rechner__ergebnis">
<div><dt>Freigabe durch das Casino spätestens</dt><dd data-aus="freigabe">–</dd></div>
<div><dt>Geld auf deinem Konto spätestens</dt><dd data-aus="ankunft">–</dd></div>
</dl>
<p class="rechner__hinweis" data-aus="hinweis" aria-live="polite">Trag das Datum deines Antrags ein, dann erscheint die Schätzung.</p>
<p class="rechner__fussnote">Obergrenze aus den längsten üblichen Laufzeiten, mit Wochenenden, bundesweiten Bankfeiertagen sowie Heiligabend und Silvester. Regionale Feiertage, zusätzliche Prüfungen und die Verifizierung bei der ersten Auszahlung sind nicht eingerechnet. Deine Eingaben bleiben in deinem Browser und werden weder gespeichert noch übertragen.</p>
</form>`;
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
  // Gleiche Formel-Grafik wie über der Rangliste; die Farben der Kriterien kehren in den Tabellen wieder.
  const balken = KRITERIEN.map((k, i) => `<span class="formel__teil teil--${i + 1}" style="--w:${Math.round(k.anteil * 100)}%"></span>`).join('');
  const kriterien = KRITERIEN.map((k, i) => `<li class="teil--${i + 1}"><strong>${Math.round(k.anteil * 100)} %</strong> ${esc(k.label)}</li>`).join('');
  const tab = tabellen
    .map(
      (t, i) =>
        `<h3><span class="farbmarke teil--${i + 1}" aria-hidden="true"></span>${esc(t.titel)}</h3><div class="table-scroll" role="region" tabindex="0" aria-label="Tabelle: ${esc(t.titel)}"><table class="t-punkte"><caption class="sr-only">${esc(t.titel)}</caption><thead><tr><th scope="col">${esc(t.spalte)}</th><th scope="col">Punkte</th></tr></thead><tbody>${t.zeilen
          .map(([l, p]) => `<tr><th scope="row">${esc(l)}</th><td class="punkte"><span class="punkte__balken teil--${i + 1}" style="--p:${p * 10}%" aria-hidden="true"></span>${p}</td></tr>`)
          .join('')}</tbody></table></div>`,
    )
    .join('');
  return `<h2 id="methodik">So berechnen wir den Auszahlungs-Score</h2>
<p>Der Score reicht von 0 bis 10 und entsteht aus vier Kriterien. Jedes Kriterium bekommt 2 bis 10 Punkte, die wir mit seinem Anteil gewichten:</p>
<figure class="formel formel--liste"><div class="formel__balken" aria-hidden="true">${balken}</div><ol class="formel__legende">${kriterien}</ol></figure>
<p>Fehlt ein Wert oder ist er noch nicht geprüft, zählt das Kriterium mit 0 Punkten. Bei gleichem Score entscheidet die kürzere Bearbeitungszeit. Tages- und Wochenlimits rechnen wir auf einen Monat um (Tag mal 30, Woche mal 4).</p>
${tab}
<p>Die Lizenzpunkte sind eine redaktionelle Einstufung. Sie spiegeln, wie streng die Auflagen der Behörde sind und ob du dich bei Problemen an eine Stelle wenden kannst, die Beschwerden tatsächlich bearbeitet. Ein hoher Score heißt nicht, dass ein Angebot in Deutschland erlaubt ist: Legal ist Online-Glücksspiel hier nur bei Anbietern mit deutscher Erlaubnis.</p>
<p><strong>Rechenbeispiel:</strong> Bearbeitung „bis 24 Stunden“ (8 Punkte), Limit 5.000 € pro Woche, also 20.000 € im Monat (8 Punkte), Umsatz 35-fach (6 Punkte), Lizenz aus Curaçao (6 Punkte). Score: 8 × 0,4 + 8 × 0,2 + 6 × 0,2 + 6 × 0,2 = 7,2.</p>`;
}

/** Tabelle aus den Casino-Daten. Ohne geprüfte Werte wird nichts ausgegeben. */
export function datenTabelle(key: string): string {
  if (key === 'methodik') return methodikHtml();
  if (key === 'tempo') return tempoHtml();
  if (key === 'methoden') return methodenHtml();
  if (key === 'ablauf') return trackerHtml('Der Weg deiner Auszahlung');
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

/**
 * Zeitachse wie in den Casino-Karten (sofort · 1 Std. · 24 Std. · 5 Tage), hier mit 0 % für „sofort“,
 * damit Spannen und Punkte am linken Rand beginnen.
 */
export function skala(stunden: number): number {
  if (stunden <= 0) return 0;
  if (stunden <= 1) return 25 * stunden;
  if (stunden <= 24) return 25 + (Math.log(stunden) / Math.log(24)) * 35;
  if (stunden <= 72) return 60 + ((stunden - 24) / 48) * 25;
  if (stunden <= 120) return 85 + ((stunden - 72) / 48) * 15;
  return 100;
}

const SKALA_HTML =
  '<div class="zeitskala" aria-hidden="true"><span style="--at:0%">sofort</span><span style="--at:25%">1 Std.</span><span style="--at:60%">24 Std.</span><span style="--at:100%">5 Tage</span></div>';

/** <div data-daten="tempo">: Bearbeitungszeiten aller Casinos der Rangliste als Punkte auf der Zeitachse. */
function tempoHtml(): string {
  const list = rangliste(MAX_CASINOS);
  const mitWert = list.filter((c) => c.bearbeitungStunden != null);
  const gruppen = new Map<number, BewerteterCasino[]>();
  for (const c of mitWert) gruppen.set(c.bearbeitungStunden!, [...(gruppen.get(c.bearbeitungStunden!) ?? []), c]);
  const spalten = [...gruppen.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(
      ([h, cs]) =>
        `<span class="tempo__spalte" style="--x:${skala(h).toFixed(1)}%"><span class="tempo__zahl">${cs.length}</span>${cs
          .map((c) => `<span class="tempo__punkt" title="${esc(c.name)}"></span>`)
          .join('')}</span>`,
    )
    .join('');
  const schnell = mitWert.filter((c) => c.bearbeitungStunden! <= 24).length;
  const sofort = mitWert.filter((c) => c.bearbeitungStunden === 0).length;
  const fehlt = list.length - mitWert.length;
  let fazit =
    schnell === list.length
      ? `Alle ${list.length} Casinos der Rangliste geben eine Bearbeitung bis 24 Stunden an, ${sofort} davon „sofort“.`
      : `${schnell} von ${list.length} Casinos der Rangliste geben eine Bearbeitung bis 24 Stunden an.`;
  if (fehlt > 0) fazit += ` Bei ${fehlt} fehlt die Angabe noch.`;
  return `<figure class="tempo"><figcaption class="tempo__titel">Bearbeitungszeit laut Anbieter, ein Punkt je Casino</figcaption><div class="tempo__plot" aria-hidden="true"><span class="tempo__zone"><span>schnell</span></span>${spalten}</div>${SKALA_HTML}<p class="tempo__fazit">${fazit}</p></figure>`;
}

interface Methode {
  name: string;
  href: string;
  icon: string;
  /** Spanne in Stunden; null = keine Auszahlung über diese Methode */
  von: number | null;
  bis?: number;
  /** gestrichelte Verlängerung (z. B. Auslandsüberweisung) */
  weiter?: number;
  dauer: string;
  kosten: string;
}

const METHODEN: Methode[] = [
  { name: 'Kryptowährung', href: '/zahlungsmethoden/krypto/', icon: 'kette', von: 5 / 60, bis: 1, dauer: 'wenige Minuten bis etwa 1 Stunde', kosten: 'Netzwerkgebühr, je nach Coin' },
  { name: 'E-Wallet', href: '/zahlungsmethoden/e-wallets/', icon: 'wallet', von: 0, bis: 24, dauer: 'sofort bis 24 Stunden', kosten: 'beim Casino meist keine, Weiterleitung zur Bank teils kostenpflichtig' },
  { name: 'Banküberweisung', href: '/zahlungsmethoden/ueberweisung/', icon: 'bank', von: 0, bis: 24, weiter: 72, dauer: 'Sekunden (Echtzeit) bis 1 Bankarbeitstag, ins Ausland länger', kosten: 'im SEPA-Raum meist keine' },
  { name: 'Kredit- oder Debitkarte', href: '/zahlungsmethoden/kreditkarte/', icon: 'karte', von: 24, bis: 120, dauer: '1 bis 5 Bankarbeitstage', kosten: 'selten, bei Fremdwährung möglich' },
  { name: 'Trustly', href: '/zahlungsmethoden/trustly/', icon: 'transfer', von: 5 / 60, bis: 24, dauer: 'oft Minuten, sonst bis 1 Bankarbeitstag', kosten: 'für Spieler meist keine' },
  { name: 'Paysafecard', href: '/zahlungsmethoden/paysafecard/', icon: 'gutschein', von: null, dauer: 'nur zum Einzahlen, Auszahlung meist per Überweisung', kosten: 'beim Kauf meist keine' },
];

/** <div data-daten="methoden">: typische Dauer nach der Freigabe als Spannen auf der Zeitachse. */
function methodenHtml(): string {
  const zeilen = METHODEN.map((m) => {
    let balken = '<div class="methode__balken methode__balken--ohne" aria-hidden="true">nur Einzahlung</div>';
    if (m.von != null && m.bis != null) {
      let spannen = `<span class="methode__spanne" style="--von:${skala(m.von).toFixed(1)}%;--bis:${skala(m.bis).toFixed(1)}%"></span>`;
      if (m.weiter) spannen += `<span class="methode__weiter" style="--von:${skala(m.bis).toFixed(1)}%;--bis:${skala(m.weiter).toFixed(1)}%"></span>`;
      balken = `<div class="methode__balken" aria-hidden="true">${spannen}</div>`;
    }
    return `<li class="methode"><p class="methode__name">${iconSvg(m.icon, 'icon methode__icon')}<a href="${url(m.href)}">${esc(m.name)}</a></p>${balken}<p class="methode__info"><span class="methode__dauer">${esc(m.dauer)}</span> <span class="methode__kosten">Gebühren: ${esc(m.kosten)}</span></p></li>`;
  }).join('');
  return `<figure class="methoden"><div class="methoden__kopf" aria-hidden="true"><span></span>${SKALA_HTML}<span></span></div><ul class="methoden__liste">${zeilen}</ul></figure>`;
}
