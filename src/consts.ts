// Zentrale Einstellungen der Website.

/**
 * Indexierung: false = alle Seiten bekommen noindex (vor dem Start, solange Inhalte geprüft werden).
 * Vor dem Launch auf true setzen. Datenschutz und 404 bleiben immer noindex.
 * Bei true bricht der Prüfskript den Build ab, wenn Casino-Daten noch nicht geprüft sind.
 */
export const INDEXING_ENABLED = false;

export const SITE_NAME = 'Auszahlungs-Check';
export const SITE_TAGLINE = 'Ratgeber für schnelle Casino-Auszahlungen';
export const SITE_DESCRIPTION =
  'Ratgeber rund um Casino-Auszahlungen: Dauer, Verifizierung, Limits, Gebühren und Zahlungsmethoden verständlich erklärt.';
export const LOCALE = 'de-DE';

/** Ziel aller Casino-Buttons und der geplanten Textlinks (siehe src/data/geldlinks.json). */
export const MAIN_SITE_URL = 'https://schneller-auszahlung-casino.com/';

/** Casino-Buttons auf der Startseite verlinken (true) oder nur als Text anzeigen (false). */
export const CASINO_BUTTONS_ENABLED = true;

/** Wie viele Casinos die Rangliste zeigt (laut Konzept 10–15). */
export const MAX_CASINOS = 15;

/** Kontaktadresse für Datenschutz und „Über uns“. Leer = Hinweis „Adresse folgt“. */
export const CONTACT_EMAIL = 'auszahlungs-check@proton.me';

export const AUTHOR = {
  name: 'Max Richter',
  id: 'max-richter',
  role: 'Autor und Redaktion',
  short:
    'Max Richter spielt und testet Online-Casinos seit 2014 und schreibt über Auszahlungen, Bonusbedingungen und Verifizierung.',
  bio: [
    'Ich spiele und teste Online-Casinos seit 2014. In dieser Zeit habe ich bei 247 Casinos selbst eingezahlt und mir Geld auszahlen lassen – bei lizenzierten Anbietern genauso wie bei Anbietern aus Grauzonen und völlig unregulierten Märkten.',
    'Seit fünf Jahren arbeite ich ausschließlich mit Echtgeld. Demo-Modi und „Test“-Konten nutze ich für mein Urteil nicht.',
    'Jeden Bonus rechne ich von Hand nach: tatsächlicher Umsatz, maximaler Cashout, Einfluss auf den RTP. Auszahlungen teste ich immer mindestens zweimal, mit einem kleinen und einem mittleren Betrag. Wenn ein Casino anfängt zu verzögern, Regeln zu ändern oder nach der Einzahlung neue Anforderungen stellt, schreibe ich das direkt und ohne Beschönigung.',
  ],
};
