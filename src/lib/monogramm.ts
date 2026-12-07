// Kürzel und Farbe je Casino: ein neutrales Erkennungszeichen statt fremder Logos (keine Markenzeichen Dritter).

const FARBEN = ['#a898ff', '#4fd1b5', '#f2b04a', '#6aa8ff', '#f08aa6', '#a6d96a', '#5ccfe6', '#f39a6b'];

export function kuerzel(name: string): string {
  const woerter = name
    .replace(/[^A-Za-zÄÖÜäöüß0-9 ]/g, '')
    .split(/\s+/)
    .filter((w) => w && w.toLowerCase() !== 'casino');
  if (!woerter.length) return name.slice(0, 2);
  if (woerter.length >= 2) return (woerter[0][0] + woerter[1][0]).toUpperCase();
  const w = woerter[0];
  if (w.length <= 3 && w === w.toUpperCase()) return w; // NV, YEP
  const gross = w.match(/[A-ZÄÖÜ]/g) ?? [];
  if (gross.length >= 2) return gross.slice(0, 2).join(''); // FoxSlots → FS
  return w[0].toUpperCase() + (w[1] ?? '').toLowerCase(); // Twindor → Tw
}

/** Farbe hängt am Casino (FNV-1a über die ID), nicht am Rang: Sie bleibt gleich, wenn sich die Reihenfolge ändert. */
export function farbe(id: string): string {
  let h = 2166136660; // Startwert so gewählt, dass die ersten Plätze unterschiedliche Farben haben
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return FARBEN[h % FARBEN.length];
}

export function monogrammHtml(name: string, id: string, klasse = 'monogramm'): string {
  return `<span class="${klasse}" style="--farbe: ${farbe(id)}" aria-hidden="true">${kuerzel(name)}</span>`;
}
