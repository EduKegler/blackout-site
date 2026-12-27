import site from '../site.config.json';

export const appStoreUrl = `https://apps.apple.com/app/id${site.appStoreId}`;
export const googlePlayUrl = `https://play.google.com/store/apps/details?id=${site.googlePlayId}`;

// The picture has text, so each language has its own.
export const shareImages = { en: '/share.jpg', pt: '/share-pt.jpg' };

// Indexable pages. The base URL comes from `domain` in site.config.json, through Astro's `site`.
// `lastmod` goes to the sitemap: the day the page's own text, links or images last changed. Update it in the same commit.
export const pages = [
  { path: '/', lastmod: '2026-12-26' },
  { path: '/support/', lastmod: '2026-10-20' },
  { path: '/privacy/', lastmod: '2026-12-27' },
  { path: '/pt/', lastmod: '2026-12-26' },
  { path: '/pt/support/', lastmod: '2026-10-20' },
  { path: '/pt/privacy/', lastmod: '2026-12-27' },
];
