import { AUTHOR, SITE_NAME, SITE_DESCRIPTION } from '../consts';
import { absUrl } from './url';

const ORG_ID = absUrl('/') + '#organization';
const WEBSITE_ID = absUrl('/') + '#website';
export const PERSON_ID = absUrl('/ueber-uns/') + '#' + AUTHOR.id;

type Node = Record<string, unknown>;

export function graph(nodes: Node[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

export function organization(): Node {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    url: absUrl('/'),
    logo: { '@type': 'ImageObject', url: absUrl('/logo.png'), width: 512, height: 512 },
    publishingPrinciples: absUrl('/ueber-uns/') + '#methodik',
  };
}

export function website(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: absUrl('/'),
    description: SITE_DESCRIPTION,
    inLanguage: 'de-DE',
    publisher: { '@id': ORG_ID },
  };
}

export function person(): Node {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: AUTHOR.name,
    url: absUrl('/ueber-uns/'),
    description: AUTHOR.short,
  };
}

export function webPage(path: string, name: string, description: string, type = 'WebPage'): Node {
  return {
    '@type': type,
    '@id': absUrl(path) + '#webpage',
    url: absUrl(path),
    name,
    description,
    inLanguage: 'de-DE',
    isPartOf: { '@id': WEBSITE_ID },
  };
}

export function article(o: {
  path: string;
  headline: string;
  description: string;
  image: string;
  published: Date;
  modified: Date;
  section?: string;
}): Node {
  return {
    '@type': 'Article',
    '@id': absUrl(o.path) + '#article',
    headline: o.headline,
    description: o.description,
    image: o.image,
    datePublished: o.published.toISOString(),
    dateModified: o.modified.toISOString(),
    inLanguage: 'de-DE',
    ...(o.section ? { articleSection: o.section } : {}),
    author: { '@id': PERSON_ID },
    publisher: { '@id': ORG_ID },
    mainEntityOfPage: { '@id': absUrl(o.path) + '#webpage' },
    isPartOf: { '@id': WEBSITE_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absUrl(item.path),
    })),
  };
}

export function faqPage(path: string, items: { frage: string; antwort: string }[]): Node {
  return {
    '@type': 'FAQPage',
    '@id': absUrl(path) + '#faq',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.frage,
      acceptedAnswer: { '@type': 'Answer', text: f.antwort },
    })),
  };
}
