import { withBase } from './paths.mjs';

/**
 * Markdown-Nachbearbeitung:
 * - interne Links laufen über withBase() (gleiche Logik wie url()),
 * - Tabellen bekommen eine Scroll-Hülle, eine versteckte Beschriftung (caption)
 *   aus der letzten Überschrift sowie scope-Attribute für Spalten und Zeilen.
 */
export function rehypeSite(options = {}) {
  const base = options.base || '/';
  return (tree) => {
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
  };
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
