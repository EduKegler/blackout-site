import site from '../site.config.json';

export const appStoreUrl = `https://apps.apple.com/app/id${site.appStoreId}`;
export const googlePlayUrl = `https://play.google.com/store/apps/details?id=${site.googlePlayId}`;

// English and Portuguese have their own pages. The other six come from `src/locales` through `src/pages/[lang]`.
export const languages = {
  en: { name: 'English', html: 'en', og: 'en_US', prefix: '' },
  pt: { name: 'Português', html: 'pt-BR', og: 'pt_BR', prefix: '/pt' },
  es: { name: 'Español', html: 'es', og: 'es_LA', prefix: '/es' },
  fr: { name: 'Français', html: 'fr', og: 'fr_FR', prefix: '/fr' },
  hi: { name: 'हिन्दी', html: 'hi', og: 'hi_IN', prefix: '/hi' },
  id: { name: 'Bahasa Indonesia', html: 'id', og: 'id_ID', prefix: '/id' },
  tr: { name: 'Türkçe', html: 'tr', og: 'tr_TR', prefix: '/tr' },
  vi: { name: 'Tiếng Việt', html: 'vi', og: 'vi_VN', prefix: '/vi' },
};
export type Lang = keyof typeof languages;

// The privacy policy exists in English and Portuguese only.
export const translationsOf = (path: string): Lang[] => path === '/privacy/' ? ['en', 'pt'] : Object.keys(languages) as Lang[];

// The picture has text in it. Only Portuguese has its own, the other languages use the English one.
export const shareImage = (lang: Lang) => lang === 'pt' ? '/share-pt.jpg' : '/share.jpg';

// Indexable pages. The base URL comes from `domain` in site.config.json, through Astro's `site`.
// `lastmod` goes to the sitemap: the day the page's own text, links or images last changed. Update it in the same commit.
export const pages = [
  { path: '/', lastmod: '2026-12-27' },
  { path: '/support/', lastmod: '2026-12-27' },
  { path: '/privacy/', lastmod: '2026-12-27' },
  { path: '/pt/', lastmod: '2026-12-27' },
  { path: '/pt/support/', lastmod: '2026-12-27' },
  { path: '/pt/privacy/', lastmod: '2026-12-27' },
  { path: '/es/', lastmod: '2026-12-27' },
  { path: '/es/support/', lastmod: '2026-12-27' },
  { path: '/fr/', lastmod: '2026-12-27' },
  { path: '/fr/support/', lastmod: '2026-12-27' },
  { path: '/hi/', lastmod: '2026-12-27' },
  { path: '/hi/support/', lastmod: '2026-12-27' },
  { path: '/id/', lastmod: '2026-12-27' },
  { path: '/id/support/', lastmod: '2026-12-27' },
  { path: '/tr/', lastmod: '2026-12-27' },
  { path: '/tr/support/', lastmod: '2026-12-27' },
  { path: '/vi/', lastmod: '2026-12-27' },
  { path: '/vi/support/', lastmod: '2026-12-27' },
];
