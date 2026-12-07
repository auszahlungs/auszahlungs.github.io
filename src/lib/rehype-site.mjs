import { withBase } from './paths.mjs';

/**
 * Markdown-Nachbearbeitung:
 * - interne Links laufen über withBase() (gleiche Logik wie url()),
 * - Tabellen bekommen eine Scroll-Hülle, eine versteckte Beschriftung (caption)
 *   aus der letzten Überschrift sowie scope-Attribute für Spalten und Zeilen,
 * - Listen, deren Punkte alle mit einem fetten Stichwort beginnen, werden zu „Merklisten“
 *   (ul) bzw. „Schritten“ (ol): Stichwort und Text stehen in eigenen Elementen, eine Zeitangabe
 *   in Klammern („Antrag stellen (1 bis 2 Minuten).“) wird zum Zeit-Chip,
 * - auf der Startseite, im Glossar und beim Spielerschutz wird jeder H2-Abschnitt in
 *   <section class="abschnitt"> gefasst. Ein Kommentar direkt unter der H2 steuert das Layout:
 *   <!-- abschnitt band recht --> (Band mit Icon) oder <!-- abschnitt raster haken --> (Merkliste als Raster mit Icon).
 *
 * Hinweis: Astro wandelt rohes HTML (rehype-raw) erst NACH diesem Plugin um. Eingebettete Tags wie
 * <div data-daten="…"></div> oder <!-- … --> sind hier deshalb noch Knoten vom Typ „raw“.
 */
export function rehypeSite(options = {}) {
  const base = options.base || '/';
  return (tree, file) => {
    const quelle = String(file?.path || file?.history?.[0] || '').replace(/\\/g, '/');
    const istStartseite = /\/startseite\/ratgeber\.md$/.test(quelle);
    const gegliedert = istStartseite || /\/seiten\/(glossar|spielerschutz)\.md$/.test(quelle);
    const tables = [];
    let lastHeading = '';

    walk(tree, null, (node, parent) => {
      if (node.type !== 'element') return;
      if (/^h[2-4]$/.test(node.tagName)) lastHeading = textOf(node).trim();
      if (node.tagName === 'a' && typeof node.properties?.href === 'string') {
        const href = node.properties.href;
        if (href.startsWith('/')) node.properties.href = withBase(href, base);
        else if (/^https?:/.test(href)) node.properties.rel = ['noopener'];
      }
      if (node.tagName === 'table' && parent) tables.push({ node, parent, caption: lastHeading });
      if (node.tagName === 'blockquote') {
        // > **Tipp:** … / > **Wichtig:** … / > **Beispiel:** … wird zum Hinweiskasten
        const p = node.children.find((c) => c.type === 'element' && c.tagName === 'p');
        const first = p && p.children.find((c) => c.type === 'element' || (c.type === 'text' && c.value.trim()));
        const label = first && first.type === 'element' && first.tagName === 'strong' ? textOf(first).trim().replace(/:$/, '').toLowerCase() : '';
        const typ = { tipp: 'tipp', wichtig: 'wichtig', beispiel: 'beispiel', 'unsere definition': 'definition' }[label];
        if (typ) {
          node.properties = { ...node.properties, className: ['callout', `callout--${typ}`] };
        }
      }
    });

    for (const { node, parent, caption } of tables) {
      enhanceTable(node, caption);
      const index = parent.children.indexOf(node);
      const columns = countColumns(node);
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['table-scroll'],
          role: 'region',
          tabIndex: 0,
          ariaLabel: caption ? `Tabelle: ${caption}` : 'Tabelle',
        },
        children: [
          {
            ...node,
            properties: { ...node.properties, className: columns >= 3 ? ['t-wide'] : [] },
          },
        ],
      };
    }

    // Listen und Abschnitte erst nach den Tabellen umbauen (die Tabellen-Schleife hält Eltern-Referenzen).
    walk(tree, null, (node) => {
      // Auf der Startseite stehen Schritt-Titel als eigene Zeile in Karten: dort ohne Schlusspunkt.
      if (node.type === 'element' && (node.tagName === 'ul' || node.tagName === 'ol')) markiereListe(node, { titelOhnePunkt: istStartseite });
    });
    if (gegliedert) abschnitte(tree);
    if (/\/seiten\/glossar\.md$/.test(quelle)) begriffe(tree);
  };
}

const el = (tagName, className, children = [], properties = {}) => ({
  type: 'element',
  tagName,
  properties: { ...(className ? { className: [].concat(className) } : {}), ...properties },
  children,
});
const istLeer = (c) => c.type === 'text' && !c.value.trim();
const klassen = (node) => [].concat(node.properties?.className || []);
const addKlasse = (node, k) => {
  node.properties = { ...node.properties, className: [...klassen(node).filter((x) => x !== k), k] };
};

/** Inhalt eines Listenpunkts: bei „lockeren“ Listen steckt er im ersten <p>. */
function punktInhalt(li) {
  const kinder = li.children.filter((c) => !istLeer(c));
  if (kinder.length && kinder[0].type === 'element' && kinder[0].tagName === 'p') return kinder[0];
  return li;
}

function beginntFett(li) {
  const box = punktInhalt(li);
  const erstes = box.children.find((c) => !istLeer(c));
  return !!erstes && erstes.type === 'element' && erstes.tagName === 'strong';
}

const ZEIT = /(minute|stunde|sekunde|tag|woche|sofort)/i;

function markiereListe(list, optionen = {}) {
  const punkte = list.children.filter((c) => c.type === 'element' && c.tagName === 'li');
  if (punkte.length < 2 || !punkte.every(beginntFett)) return;
  addKlasse(list, list.tagName === 'ol' ? 'schritte' : 'merkliste');
  for (const li of punkte) {
    const box = punktInhalt(li);
    const i = box.children.findIndex((c) => !istLeer(c));
    const titel = box.children[i];
    addKlasse(titel, 'merk__titel');
    // „Antrag stellen (1 bis 2 Minuten).“ → Titel + Zeit-Chip
    const text = textOf(titel).trim();
    const nurText = titel.children.length === 1 && titel.children[0].type === 'text';
    const m = text.match(/^(.+?)\s*\(([^()]+)\)\.?$/);
    const zeit = nurText && m && ZEIT.test(m[2]) ? m[2] : null;
    if (zeit) titel.children = [{ type: 'text', value: m[1] }];
    else if (nurText && list.tagName === 'ol' && optionen.titelOhnePunkt) titel.children = [{ type: 'text', value: text.replace(/[.:]$/, '') }];
    const rest = box.children.slice(i + 1);
    while (rest.length && istLeer(rest[0])) rest.shift();
    const neu = [...box.children.slice(0, i + 1)];
    if (zeit) neu.push({ type: 'text', value: ' ' }, el('span', 'merk__zeit', [{ type: 'text', value: zeit }]));
    if (rest.length) neu.push({ type: 'text', value: ' ' }, el('span', 'merk__text', rest));
    box.children = neu;
    addKlasse(li, 'merk');
  }
}

/** Steuerkommentar <!-- abschnitt band recht --> lesen und entfernen. */
function steuerung(kinder) {
  const i = kinder.findIndex((c) => c.type === 'raw' && /^<!--\s*abschnitt\b/.test(c.value.trim()));
  if (i < 0) return null;
  const [, layout = '', icon = ''] = kinder[i].value.replace(/<!--|-->/g, '').trim().split(/\s+/);
  kinder.splice(i, 1);
  return { layout, icon };
}

function slug(text) {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Jeden H2-Abschnitt der obersten Ebene in <section class="abschnitt"> fassen. */
function abschnitte(tree) {
  const neu = [];
  let aktuell = null;
  for (const kind of tree.children) {
    if (kind.type === 'element' && kind.tagName === 'h2') {
      aktuell = el('section', 'abschnitt', [kind], { dataAbschnitt: slug(textOf(kind)) });
      neu.push(aktuell);
    } else if (aktuell) aktuell.children.push(kind);
    else neu.push(kind);
  }
  tree.children = neu;
  for (const sec of neu) {
    if (sec.type !== 'element' || sec.tagName !== 'section') continue;
    const s = steuerung(sec.children);
    for (const c of sec.children) {
      const m = c.type === 'raw' && c.value.match(/data-daten="([a-z-]+)"/);
      if (m) {
        addKlasse(sec, 'abschnitt--figur');
        addKlasse(sec, `abschnitt--${m[1]}`);
      }
    }
    if (!s) continue;
    if (s.layout === 'band') {
      addKlasse(sec, 'abschnitt--band');
      const h2 = sec.children.findIndex((c) => c.type === 'element' && c.tagName === 'h2');
      // Kennzahlen (<div class="kennzahlen">) stehen im Band links unter der Überschrift
      const kennzahlen = sec.children.filter((c) => c.type === 'raw' && /class="kennzahlen"/.test(c.value));
      const kopf = el('div', 'abschnitt__kopf', [
        { type: 'raw', value: icon(s.icon || 'recht', 'abschnitt__icon') },
        sec.children[h2],
        ...kennzahlen,
      ]);
      const rumpf = el('div', 'abschnitt__rumpf', sec.children.filter((c, j) => j !== h2 && !kennzahlen.includes(c)));
      sec.children = [kopf, rumpf];
    }
    if (s.layout === 'raster' || s.layout === 'zeilen') {
      addKlasse(sec, `abschnitt--${s.layout}`);
      for (const n of sec.children) {
        if (n.type !== 'element' || n.tagName !== 'ul') continue;
        addKlasse(n, 'raster');
        addKlasse(n, `raster--${s.layout}`);
        addKlasse(n, `raster--${s.icon || 'haken'}`);
        for (const li of n.children) {
          if (li.type === 'element' && li.tagName === 'li') li.children.unshift({ type: 'raw', value: icon(s.icon || 'haken', 'raster__icon') });
        }
      }
    }
    if (s.layout === 'kontakte') {
      // **Land** + Liste → Kontaktkarte; aufeinanderfolgende Karten → Raster
      addKlasse(sec, 'abschnitt--kontakte');
      const kinder = [];
      let raster = null;
      for (let j = 0; j < sec.children.length; j++) {
        const k = sec.children[j];
        const echte = k.type === 'element' && k.tagName === 'p' ? k.children.filter((c) => !istLeer(c)) : [];
        const istLand = echte.length === 1 && echte[0].type === 'element' && echte[0].tagName === 'strong';
        if (istLand) {
          let n = j + 1;
          while (n < sec.children.length && istLeer(sec.children[n])) n++;
          const liste = sec.children[n];
          if (liste && liste.type === 'element' && liste.tagName === 'ul') {
            if (!raster) {
              raster = el('div', 'kontakte');
              kinder.push(raster);
            }
            addKlasse(k, 'kontakt__land');
            raster.children.push(el('div', 'kontakt', [{ type: 'raw', value: icon(s.icon || 'telefon', 'kontakt__icon') }, k, liste]));
            j = n;
            continue;
          }
        }
        if (!istLeer(k)) raster = k.type === 'element' ? null : raster;
        kinder.push(k);
      }
      sec.children = kinder;
    }
  }
}

/** Glossar: jeder H3-Begriff wird eine Karte, die Karten eines Abschnitts ein Raster. */
function begriffe(tree) {
  walk(tree, null, (node) => {
    if (node.type !== 'element' || node.tagName !== 'section') return;
    const kinder = [];
    let raster = null;
    let karte = null;
    for (const k of node.children) {
      if (k.type === 'element' && k.tagName === 'h3') {
        if (!raster) {
          raster = el('div', 'begriffe');
          kinder.push(raster);
        }
        karte = el('div', 'begriff', [k]);
        raster.children.push(karte);
      } else if (karte) karte.children.push(k);
      else kinder.push(k);
    }
    node.children = kinder;
  });
}

// Kleine Kopie der Icons aus src/lib/icons.ts (dieses Plugin läuft außerhalb von Vite und kann TS nicht importieren).
const ICONS = {
  haken: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  warnung: '<path d="M10.3 4.6a2 2 0 0 1 3.4 0l7 12.2a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/><path d="M12 9.5v4M12 16.6v.01"/>',
  recht: '<path d="M12 4v15.5M8 20h8M5 7h14"/><path d="M2.5 13L5 7l2.5 6a2.5 2.5 0 0 1-5 0zM16.5 13L19 7l2.5 6a2.5 2.5 0 0 1-5 0z"/>',
  schild: '<path d="M12 3.2l7 2.8v5.6c0 4.4-2.9 7.6-7 9.2-4.1-1.6-7-4.8-7-9.2V6z"/><path d="M9.2 12l2 2 3.8-4"/>',
  telefon: '<path d="M6.6 3.5h2.9l1.5 4-2 1.6a11.5 11.5 0 0 0 5.9 5.9l1.6-2 4 1.5v2.9a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z"/>',
  herz: '<path d="M12 19.5s-7.5-4.6-7.5-10.1A4.1 4.1 0 0 1 12 7.1a4.1 4.1 0 0 1 7.5 2.3c0 5.5-7.5 10.1-7.5 10.1z"/>',
  punkt: '<circle cx="12" cy="12" r="3.2"/>',
};

function icon(name, klasse) {
  return `<svg class="${klasse}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.punkt}</svg>`;
}

function walk(node, parent, fn) {
  fn(node, parent);
  if (node.children) for (const child of [...node.children]) walk(child, node, fn);
}

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children || []).map(textOf).join('');
}

function countColumns(table) {
  let max = 0;
  walk(table, null, (n) => {
    if (n.type === 'element' && n.tagName === 'tr') {
      max = Math.max(max, n.children.filter((c) => c.type === 'element').length);
    }
  });
  return max;
}

function enhanceTable(table, caption) {
  table.children.unshift({
    type: 'element',
    tagName: 'caption',
    properties: { className: ['sr-only'] },
    children: [{ type: 'text', value: caption || 'Übersicht' }],
  });
  for (const section of table.children) {
    if (section.type !== 'element') continue;
    if (section.tagName === 'thead') {
      walk(section, null, (n) => {
        if (n.type === 'element' && n.tagName === 'th') n.properties = { ...n.properties, scope: 'col' };
      });
    }
    if (section.tagName === 'tbody') {
      for (const row of section.children) {
        if (row.type !== 'element' || row.tagName !== 'tr') continue;
        const first = row.children.find((c) => c.type === 'element');
        if (first && first.tagName === 'td') {
          first.tagName = 'th';
          first.properties = { ...first.properties, scope: 'row' };
        }
      }
    }
  }
}
