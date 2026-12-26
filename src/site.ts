import site from '../site.config.json';

export const appStoreUrl = `https://apps.apple.com/app/id${site.appStoreId}`;
export const googlePlayUrl = `https://play.google.com/store/apps/details?id=${site.googlePlayId}`;

// Indexable pages. The base URL comes from `domain` in site.config.json, through Astro's `site`.
export const paths = ['/', '/support/', '/privacy/', '/pt/', '/pt/support/', '/pt/privacy/'];
