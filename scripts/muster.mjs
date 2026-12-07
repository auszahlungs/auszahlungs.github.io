// Erzeugt das Guilloche-Muster (Rosette wie auf Banknoten) als SVG in public/muster/.
// Einmal ausführen: node scripts/muster.mjs – die Datei wird mit eingecheckt.
// Die Farbe kommt nicht aus der Datei: Sie wird als CSS-Maske genutzt (mask-image), die Fläche darunter
// trägt var(--c-accent). So bleiben alle Farben in global.css.
import fs from 'node:fs';
import path from 'node:path';

const S = 4000; // Rechenraster, ganzzahlige Koordinaten
const M = S / 2;

function kurve(radius, punkteJeBogen, boegen) {
  const n = boegen * punkteJeBogen;
  let d = '';
  let px = 0;
  let py = 0;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = radius(t);
    const x = Math.round(M + r * Math.cos(t));
    const y = Math.round(M + r * Math.sin(t));
    if (i === 0) d += `M${x} ${y}l`;
    else {
      const dx = x - px;
      const dy = y - py;
      d += `${i > 1 && dx >= 0 ? ' ' : ''}${dx}${dy >= 0 ? ' ' : ''}${dy}`;
    }
    px = x;
    py = y;
  }
  return d + 'z';
}

const pfade = [];
// Außenring: 6 versetzte Wellen mit 18 Bögen ergeben das „gewebte“ Band.
for (let k = 0; k < 6; k++) {
  const phase = (k / 6) * ((Math.PI * 2) / 18);
  pfade.push(kurve((t) => 1520 + 190 * Math.sin(18 * t + phase * 18) + 40 * Math.sin(36 * t), 18, 18));
}
// Mittelring: 5 Wellen mit 12 Bögen
for (let k = 0; k < 5; k++) {
  const phase = (k / 5) * ((Math.PI * 2) / 12);
  pfade.push(kurve((t) => 1020 + 150 * Math.sin(12 * (t + phase)), 18, 12));
}
// Kern: 4 Wellen mit 8 Bögen
for (let k = 0; k < 4; k++) {
  const phase = (k / 4) * ((Math.PI * 2) / 8);
  pfade.push(kurve((t) => 520 + 120 * Math.sin(8 * (t + phase)), 18, 8));
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" fill="none" stroke="#000" stroke-width="9">${pfade
  .map((d) => `<path d="${d}"/>`)
  .join('')}<circle cx="${M}" cy="${M}" r="1840" stroke-width="7"/><circle cx="${M}" cy="${M}" r="1290" stroke-width="7"/><circle cx="${M}" cy="${M}" r="760" stroke-width="7"/></svg>\n`;

const ziel = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'public', 'muster');
fs.mkdirSync(ziel, { recursive: true });
fs.writeFileSync(path.join(ziel, 'rosette.svg'), svg);
console.log('rosette.svg', (svg.length / 1024).toFixed(1), 'KB');
