#!/usr/bin/env node
/**
 * Redaktionsplan anzeigen und bei Bedarf verschieben.
 *
 *   npm run plan
 *     zeigt alle Artikel, deren Datum noch in der Zukunft liegt.
 *
 *   npm run plan -- --start 2026-12-14 --vor-dem-start
 *     verschiebt alle Daten (Startseiten und geplante Artikel) um denselben Abstand,
 *     sodass die Startseiten auf das angegebene Datum fallen. Nur vor dem Launch benutzen:
 *     auf einer laufenden Website würden bereits veröffentlichte Seiten wieder verschwinden.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'src/content/seiten';
const TAG = 24 * 60 * 60 * 1000;
const args = process.argv.slice(2);
const startArg = args.includes('--start') ? args[args.indexOf('--start') + 1] : null;
const bestaetigt = args.includes('--vor-dem-start');

const seiten = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const pfad = path.join(DIR, f);
    const text = fs.readFileSync(pfad, 'utf8');
    const fm = text.split('---')[1] ?? '';
    const feld = (k) => (fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm')) || [])[1] ?? '';
    return { pfad, text, slug: feld('slug'), keyword: feld('keyword'), datum: feld('veroeffentlicht') };
  });

const plus = (iso, tage) => new Date(Date.parse(`${iso}T00:00:00Z`) + tage * TAG).toISOString().slice(0, 10);
const heute = new Date().toISOString().slice(0, 10);

if (startArg) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startArg)) {
    console.error('Bitte das Datum im Format JJJJ-MM-TT angeben, zum Beispiel: --start 2026-12-14');
    process.exit(1);
  }
  const bisher = seiten.map((s) => s.datum).sort()[0];
  const delta = Math.round((Date.parse(startArg) - Date.parse(bisher)) / TAG);
  const verschwinden = seiten.filter((s) => s.datum <= heute && plus(s.datum, delta) > heute).length;
  if (delta === 0) {
    console.log(`Die Startseiten stehen bereits auf ${startArg}. Nichts zu tun.\n`);
  } else if (verschwinden && !bestaetigt) {
    console.error(
      `Achtung: ${verschwinden} Seiten, die heute schon sichtbar wären, rücken in die Zukunft.\n` +
        'Ist die Website noch nicht online, wiederhole den Befehl mit --vor-dem-start.',
    );
    process.exit(1);
  } else {
    for (const s of seiten) {
      const neu = s.text
        .replace(/^veroeffentlicht: (\d{4}-\d{2}-\d{2})$/m, (_m, d) => `veroeffentlicht: ${plus(d, delta)}`)
        .replace(/^aktualisiert: (\d{4}-\d{2}-\d{2})$/m, (_m, d) => `aktualisiert: ${plus(d, delta)}`);
      fs.writeFileSync(s.pfad, neu);
      s.datum = plus(s.datum, delta);
    }
    const geldPfad = 'src/data/geldlinks.json';
    const geld = JSON.parse(fs.readFileSync(geldPfad, 'utf8'));
    for (const l of geld.links) if (l.ab) l.ab = plus(l.ab, delta);
    fs.writeFileSync(geldPfad, JSON.stringify(geld, null, 2) + '\n');
    console.log(`Alle Daten um ${delta > 0 ? '+' : ''}${delta} Tage verschoben (Start bisher ${bisher}, jetzt ${startArg}), auch die Termine der Textlinks.\n`);
  }
}

const plan = seiten.filter((s) => s.datum > heute).sort((a, b) => a.datum.localeCompare(b.datum));
console.log(`Geplant nach dem ${heute}: ${plan.length} Seiten\n`);
for (const s of plan) console.log(`${s.datum}  /${s.slug}/`.padEnd(46) + s.keyword);

const geldListe = JSON.parse(fs.readFileSync('src/data/geldlinks.json', 'utf8')).links;
console.log(`\nTextlinks zur Hauptseite: ${geldListe.length}\n`);
for (const l of [...geldListe].sort((a, b) => String(a.ab).localeCompare(String(b.ab)))) {
  const status = l.aktiv ? 'von Hand aktiv' : l.ab ? (l.ab <= heute ? 'aktiv seit ' + l.ab : 'ab ' + l.ab) : 'aus';
  console.log(`${status}`.padEnd(20) + `${l.seite}`.padEnd(34) + `${l.typ}: ${l.text}`);
}
