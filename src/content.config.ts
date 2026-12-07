import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.array(z.object({ frage: z.string(), antwort: z.string() }));

/** Alle Unterseiten: Artikel, Hub und Service-Seiten. Die URL ergibt sich aus „slug“. */
const seiten = defineCollection({
  loader: glob({ base: './src/content/seiten', pattern: '**/*.md' }),
  schema: z.object({
    slug: z.string(),
    title: z.string().max(60, 'Title höchstens 60 Zeichen'),
    description: z.string().min(70).max(155, 'Description höchstens 155 Zeichen'),
    h1: z.string(),
    navTitel: z.string(),
    typ: z.enum(['artikel', 'hub', 'seite']),
    cluster: z.string().optional(),
    keyword: z.string().optional(),
    teaser: z.string().optional(),
    veroeffentlicht: z.coerce.date(),
    aktualisiert: z.coerce.date(),
    kurz: z.array(z.string()).optional(),
    faq: faq.optional(),
    verwandt: z.array(z.string()).optional(),
    /** Erfahrung des Autors in eigenen Worten (nur echte Erlebnisse), erscheint als Kasten „Aus der Praxis“. */
    praxis: z.string().min(40).max(700).optional(),
    noindex: z.boolean().default(false),
    /** Spielerschutz-Themen (z. B. Selbstsperre): kein Link zur Rangliste im Text. Der Prüfskript achtet darauf. */
    ohneRangliste: z.boolean().default(false),
  }),
});

/** Textbausteine der Startseite. */
const startseite = defineCollection({
  loader: glob({ base: './src/content/startseite', pattern: '*.md' }),
  schema: z.object({
    // Platzhalter {jahr}, {monat}, {anzahl} werden ersetzt; die Endlänge prüft scripts/check.mjs.
    title: z.string().max(70).optional(),
    description: z.string().max(165).optional(),
    h1: z.string().optional(),
    aktualisiert: z.coerce.date().optional(),
    faq: faq.optional(),
  }),
});

export const collections = { seiten, startseite };
