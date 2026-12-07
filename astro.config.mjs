// @ts-check
import { defineConfig } from 'astro/config';
import { rehypeSite } from './src/lib/rehype-site.mjs';

// Produktion: https://auszahlungs.github.io/ (Repository auszahlungs.github.io, GitHub-Account auszahlungs).
// Eigene Domain: nur hier die Adresse ändern (siehe README, „Свой домен“).
// SITE_URL und BASE_PATH lassen sich nur für Vorschau-Builds überschreiben.
const site = process.env.SITE_URL || 'https://auszahlungs.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  markdown: {
    // Deutsche Anführungszeichen („…“) stehen direkt im Text, deshalb keine Smartypants.
    smartypants: false,
    rehypePlugins: [[rehypeSite, { base }]],
  },
});
