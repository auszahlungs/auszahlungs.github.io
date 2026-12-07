// Eigene Linien-Icons (24er-Raster, 1,75 px Strich, runde Enden). Keine fremden Icon-Sets, keine Logos.
// Farbe kommt immer aus currentColor, damit die Design-Tokens greifen.

const PFADE: Record<string, string> = {
  uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  karte: '<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="M3 9.5h18M7 14.5h3.5"/>',
  limit: '<path d="M4 16.5a8 8 0 0 1 16 0"/><path d="M12 16.5l3.6-4.6"/><path d="M3.5 20h17"/><path d="M6.4 11.2l1 .8M12 8.5v1.2M17.6 11.2l-1 .8"/>',
  bonus: '<rect x="4" y="10" width="16" height="10" rx="1.6"/><rect x="3" y="7" width="18" height="3" rx="1"/><path d="M12 7v13"/><path d="M12 7c-1.2-2.6-4.6-3.4-4.9-1.4C6.8 7.2 10 7 12 7zm0 0c1.2-2.6 4.6-3.4 4.9-1.4.3 1.6-2.9 1.4-4.9 1.4z"/>',
  rettung: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M14.5 14.5L18 18M18 6l-3.5 3.5M9.5 14.5L6 18"/>',
  recht: '<path d="M12 4v15.5M8 20h8M5 7h14"/><path d="M2.5 13L5 7l2.5 6a2.5 2.5 0 0 1-5 0zM16.5 13L19 7l2.5 6a2.5 2.5 0 0 1-5 0z"/>',
  buch: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
  haken: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  warnung: '<path d="M10.3 4.6a2 2 0 0 1 3.4 0l7 12.2a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/><path d="M12 9.5v4M12 16.6v.01"/>',
  blitz: '<path d="M13 3L5.5 13.2h5.8L10.5 21 18 10.8h-5.8z"/>',
  null: '<circle cx="12" cy="12" r="8.5"/><path d="M6.2 17.8L17.8 6.2"/>',
  sinkt: '<path d="M4 7l5.5 5.5 3.5-3.5 7 7"/><path d="M20 11v5h-5"/>',
  muenzen: '<ellipse cx="12" cy="6.8" rx="6.5" ry="2.8"/><path d="M5.5 6.8v5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8v-5"/><path d="M5.5 11.8v5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8v-5"/>',
  medaille: '<path d="M8.5 3.5l3.5 6 3.5-6"/><circle cx="12" cy="15" r="5.2"/><path d="M12 12.6v4.8"/>',
  schild: '<path d="M12 3.2l7 2.8v5.6c0 4.4-2.9 7.6-7 9.2-4.1-1.6-7-4.8-7-9.2V6z"/><path d="M9.2 12l2 2 3.8-4"/>',
  ausweis: '<rect x="3" y="5" width="18" height="14" rx="2.2"/><circle cx="8.8" cy="10.6" r="1.9"/><path d="M5.9 15.8c.6-1.5 1.7-2.2 2.9-2.2s2.3.7 2.9 2.2M14 10h4M14 13.5h4"/>',
  rechner: '<rect x="5" y="3" width="14" height="18" rx="2.2"/><rect x="8" y="6" width="8" height="3.2" rx=".6"/><path d="M8.6 13h.01M12 13h.01M15.4 13h.01M8.6 16.6h.01M12 16.6h.01M15.4 16.6h.01"/>',
  pfeil: '<path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/>',
  lupe: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6L20.5 20.5"/>',
  herz: '<path d="M12 19.5s-7.5-4.6-7.5-10.1A4.1 4.1 0 0 1 12 7.1a4.1 4.1 0 0 1 7.5 2.3c0 5.5-7.5 10.1-7.5 10.1z"/>',
  telefon: '<path d="M6.6 3.5h2.9l1.5 4-2 1.6a11.5 11.5 0 0 0 5.9 5.9l1.6-2 4 1.5v2.9a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z"/>',
  sanduhr: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.6 8 4.4 8 8.5s-8 3.9-8 8.5M16 3.5c0 4.6-8 4.4-8 8.5s8 3.9 8 8.5"/>',
  bank: '<path d="M3.5 9L12 4.5 20.5 9M5.5 9.5v7.5M10 9.5v7.5M14 9.5v7.5M18.5 9.5v7.5M3.5 20h17"/>',
  wallet: '<path d="M18 7.5V6a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20H19a2 2 0 0 0 2-2v-8.5a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 1 3 5"/><path d="M16.5 13.8h.01"/>',
  kette: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 12l7.8-4.5M12 12v9M12 12L4.2 7.5"/>',
  kreuz: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>',
  start: '<path d="M5 20V4.5M5 5h11l-2.2 3.5L16 12H5"/>',
  hilfe: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 17v.01"/>',
  transfer: '<path d="M4 8.5h14M14.5 5L18 8.5 14.5 12M20 15.5H6M9.5 12L6 15.5l3.5 3.5"/>',
  gutschein: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6.5v1.6M14.5 11.2v1.6M14.5 15.9v1.6"/>',
  dokument: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
};

export type IconName = keyof typeof PFADE;

/** Inline-SVG für Komponenten (set:html) und für die HTML-Nachbearbeitung. Immer dekorativ. */
export function iconSvg(name: string, klasse = 'icon'): string {
  const pfad = PFADE[name] ?? PFADE.dokument;
  return `<svg class="${klasse}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${pfad}</svg>`;
}

/** Ein Icon je Themen-Cluster (Hub, Artikelkopf, „Neu im Ratgeber“). */
export const CLUSTER_ICON: Record<string, string> = {
  'Dauer und Ablauf': 'uhr',
  Zahlungsmethoden: 'karte',
  'Limits und Kosten': 'limit',
  'Bonus und Bedingungen': 'bonus',
  'Probleme lösen': 'rettung',
  'Recht und Steuern': 'recht',
  Grundlagen: 'buch',
};

export function clusterIcon(cluster: string | undefined | null): string {
  return (cluster && CLUSTER_ICON[cluster]) || 'dokument';
}

/** Anker-ID eines Clusters im Hub, z. B. „Probleme lösen“ → „probleme-loesen“. */
export function clusterId(cluster: string): string {
  return cluster
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
