import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';

const root = process.cwd();
const font = (p: string) => fs.readFileSync(path.join(root, 'node_modules', p));
let fonts: { name: string; data: Buffer; weight: 400 | 800; style: 'normal' }[] | null = null;
function loadFonts() {
  fonts ??= [
    { name: 'Archivo', data: font('@fontsource/archivo/files/archivo-latin-800-normal.woff'), weight: 800, style: 'normal' },
    { name: 'Atkinson', data: font('@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff'), weight: 400, style: 'normal' },
  ];
  return fonts;
}

type El = { type: string; props: Record<string, unknown> };
const h = (type: string, props: Record<string, unknown>, ...children: unknown[]): El => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
});

const C = { bg: '#1b1e26', surface: '#242834', text: '#eef0f6', muted: '#a8aebf', accent: '#a898ff', line: '#2d3241' };

function logo(size: number): El {
  return h(
    'svg',
    { width: size, height: size, viewBox: '0 0 32 32' },
    h('circle', { cx: 16, cy: 16, r: 13, fill: 'none', stroke: C.line, 'stroke-width': 3 }),
    h('path', { d: 'M16 3a13 13 0 1 1-12.4 17', fill: 'none', stroke: C.accent, 'stroke-width': 3, 'stroke-linecap': 'round' }),
    h('path', { d: 'M10.4 16.4l3.9 3.9 7.4-8.1', fill: 'none', stroke: C.text, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  );
}

/** Open-Graph-Bild 1200 × 675 als JPEG. */
export async function ogImage(title: string, kicker: string): Promise<Buffer> {
  const size = title.length > 70 ? 58 : title.length > 45 ? 66 : 76;
  const tree = h(
    'div',
    {
      style: {
        width: 1200,
        height: 675,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background: C.bg,
        color: C.text,
        fontFamily: 'Atkinson',
      },
    },
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center', gap: 18 } },
      logo(56),
      h('div', { style: { fontFamily: 'Archivo', fontWeight: 800, fontSize: 34, letterSpacing: -0.5 } }, 'Auszahlungs-Check'),
    ),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 22 } },
      h('div', { style: { fontSize: 28, color: C.accent } }, kicker),
      h('div', { style: { fontFamily: 'Archivo', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -1, maxWidth: 1000 } }, title),
    ),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
      h(
        'div',
        { style: { display: 'flex', height: 12, borderRadius: 999, background: C.line, position: 'relative' } },
        h('div', { style: { width: '26%', height: 12, borderRadius: 999, background: C.accent } }),
      ),
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', fontSize: 22, color: C.muted } },
        h('span', {}, 'sofort'),
        h('span', {}, '1 Std.'),
        h('span', {}, '24 Std.'),
        h('span', {}, '5 Tage'),
      ),
    ),
  );
  const svg = await satori(tree as never, { width: 1200, height: 675, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

/** Logo als PNG (für JSON-LD und Apple-Touch-Icon). */
export async function logoPng(size: number): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="${C.bg}"/><g transform="translate(4 4)"><circle cx="16" cy="16" r="13" fill="none" stroke="${C.line}" stroke-width="3"/><path d="M16 3a13 13 0 1 1-12.4 17" fill="none" stroke="${C.accent}" stroke-width="3" stroke-linecap="round"/><path d="M10.4 16.4l3.9 3.9 7.4-8.1" fill="none" stroke="${C.text}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
