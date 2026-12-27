import type { APIRoute } from 'astro';
import { pages } from '../site';

export const GET: APIRoute = ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ path, lastmod }) => `  <url><loc>${new URL(path, site)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
