import { readFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import site from '../site.config.json' with { type: 'json' };

const base = '/';
const origin = `https://${site.domain}`;
const stores = [`https://apps.apple.com/app/id${site.appStoreId}`, `https://play.google.com/store/apps/details?id=${site.googlePlayId}`];
const languages = {
  en: { html: 'en', og: 'en_US', name: 'English' },
  pt: { html: 'pt-BR', og: 'pt_BR', name: 'Português' },
  es: { html: 'es', og: 'es_LA', name: 'Español' },
  fr: { html: 'fr', og: 'fr_FR', name: 'Français' },
  hi: { html: 'hi', og: 'hi_IN', name: 'हिन्दी' },
  id: { html: 'id', og: 'id_ID', name: 'Bahasa Indonesia' },
  tr: { html: 'tr', og: 'tr_TR', name: 'Türkçe' },
  vi: { html: 'vi', og: 'vi_VN', name: 'Tiếng Việt' },
};
const prefixOf = lang => lang === 'en' ? base : `${base}${lang}/`;
// A política só existe em inglês e português.
const translationsOf = page => page === 'privacy/' ? ['en', 'pt'] : Object.keys(languages);
const routes = ['404.html', ...['', 'support/', 'privacy/'].flatMap(page => translationsOf(page).map(lang => `${prefixOf(lang).slice(1)}${page}index.html`))];
const seen = { title: new Map(), description: new Map() };
for (const route of routes) {
  const html = await readFile(`dist/${route}`, 'utf8');
  const lang = Object.keys(languages).find(code => route.startsWith(`${code}/`)) ?? 'en';
  const portuguese = lang === 'pt';
  const prefix = prefixOf(lang);
  const policy = `${portuguese ? prefix : base}privacy/`;
  assert.ok(html.includes(`<html lang="${languages[lang].html}"`), `${route}: lang`);
  assert.ok(!/\{[A-Z]+\}/.test(html), `${route}: marcador sem texto`);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.equal((html.match(/<script\b/gi) || []).length, data.length, `${route}: script inesperado`);
  assert.ok(!/<form\b/i.test(html), `${route}: formulário inesperado`);
  for (const [rel, file] of [['icon', 'favicon.ico'], ['icon', 'icon-192.png'], ['apple-touch-icon', 'apple-touch-icon.png']]) {
    assert.ok(html.includes(`<link rel="${rel}" href="${base}${file}"`), `${route}: falta ${file}`);
  }
  if (route === '404.html') {
    for (const crawler of ['robots', 'googlebot', 'bingbot']) {
      assert.match(html, new RegExp(`<meta name="${crawler}" content="noindex, nofollow,`));
    }
    assert.ok(!/rel="canonical"|hreflang=/.test(html), `${route}: canonical ou hreflang na 404`);
  } else {
    assert.ok(!/<meta name="(robots|googlebot|bingbot)"/.test(html), `${route}: bloqueio de indexação`);
    const path = `/${route.replace('index.html', '')}`;
    const page = path.slice(prefix.length);
    const translations = translationsOf(page);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`), `${route}: canonical`);
    assert.ok(html.includes(`<meta property="og:url" content="${origin}${path}">`), `${route}: og:url`);
    // Todas as páginas do grupo têm a mesma lista, então cada uma aponta para si e para as outras.
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(match => match.slice(1));
    assert.deepEqual(alternates, [...translations.map(code => [languages[code].html, `${origin}${prefixOf(code)}${page}`]), ['x-default', `${origin}${base}${page}`]], `${route}: hreflang`);
    const switcher = html.match(/<details class="languages">(.*?)<\/details>/s)[1];
    assert.match(switcher, new RegExp(`<summary aria-label="[^"]+: ${languages[lang].name}">`), `${route}: nome do seletor de idioma`);
    const options = [...switcher.matchAll(/<a href="([^"]+)" hreflang="([^"]+)" lang="([^"]+)"( aria-current="page")?>([^<]+)<\/a>/g)].map(match => match.slice(1));
    assert.deepEqual(options, translations.map(code => [`${prefixOf(code)}${page}`, languages[code].html, languages[code].html, code === lang ? ' aria-current="page"' : undefined, languages[code].name]), `${route}: seletor de idioma`);
    assert.ok(html.includes(`<meta property="og:locale" content="${languages[lang].og}">`), `${route}: og:locale`);
    assert.ok(html.includes(`<meta property="og:image" content="${origin}/${portuguese ? 'share-pt.jpg' : 'share.jpg'}">`), `${route}: og:image`);
    assert.match(html, /<meta property="og:image:alt" content="[^"]+">/);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `${route}: twitter:card`);
    const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.ok(description.length <= 155, `${route}: descrição com ${description.length} caracteres`);
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    for (const [key, text] of Object.entries({ title, description })) {
      assert.ok(!seen[key].has(text), `${route}: ${key} igual a ${seen[key].get(text)}, falta traduzir`);
      seen[key].set(text, route);
      assert.ok(html.includes(`<meta property="og:${key}" content="${text}">`), `${route}: og:${key}`);
      assert.ok(html.includes(`<meta name="twitter:${key}" content="${text}">`), `${route}: twitter:${key}`);
    }
  }
  if (route === `${prefix.slice(1)}index.html`) {
    const [game, ...others] = data.map(match => JSON.parse(match[1]));
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Voidy', url: `${origin}/` };
    assert.deepEqual(others, lang === 'en' ? [website] : [], `${route}: JSON-LD do site`);
    assert.deepEqual(game.offers.map(offer => offer.url), stores);
    assert.ok(game.genre.length === 2 && game.genre.every(Boolean), `${route}: genre do JSON-LD`);
    assert.equal(game.url, `${origin}${prefix}`, `${route}: url do JSON-LD`);
    assert.ok(html.includes(`<meta name="description" content="${game.description.replaceAll('&', '&#38;').replaceAll('"', '&#34;')}">`), `${route}: descrição do JSON-LD`);
    const images = [...html.matchAll(/<img src="([^"]*)" alt="[^"]+" width="\d+" height="\d+" loading="lazy"/g)].map(match => `${origin}${match[1]}`);
    assert.equal(images.length, 3, `${route}: imagens do jogo`);
    assert.deepEqual(game.screenshot, images, `${route}: imagens do JSON-LD`);
    const sets = [...html.matchAll(/ srcset="([^"]*)" sizes="[^"]+"/g)].map(match => match[1].split(', '));
    assert.deepEqual(sets.map(set => `${origin}${set.at(-1).split(' ')[0]}`), images, `${route}: srcset`);
    for (const candidate of sets.flat()) await readFile(`dist${candidate.split(' ')[0]}`);
    assert.equal(game.image, `${origin}/${portuguese ? 'share-pt.jpg' : 'share.jpg'}`, `${route}: imagem do JSON-LD`);
    for (const store of stores) assert.ok(html.includes(`href="${store}"`), `${route}: link ausente ${store}`);
    assert.ok(html.includes(`<meta name="apple-itunes-app" content="app-id=${site.appStoreId}">`), `${route}: apple-itunes-app`);
  } else {
    assert.equal(data.length, 0, `${route}: JSON-LD fora do início`);
  }
  assert.ok(!html.includes('Prévia local'), `${route}: aviso de prévia no build aprovado`);
  if (/(^|\/)(support|privacy)\//.test(route)) {
    assert.ok(html.includes(`href="mailto:${site.email}"`), `${route}: contato ausente ${site.email}`);
  }
  for (const path of [prefix, `${prefix}support/`, policy]) {
    assert.ok(html.includes(`href="${path}"`), `${route}: link ausente ${path}`);
  }
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
    assert.ok(match[1].startsWith(base), `Caminho fora da base: ${match[1]}`);
    const relative = match[1].slice(base.length);
    await readFile(`dist/${relative}${relative.endsWith('/') || !relative ? 'index.html' : ''}`);
  }
}
for (const image of ['share.jpg', 'share-pt.jpg']) assert.ok((await stat(`dist/${image}`)).size <= 300_000, `${image} com mais de 300 KB`);
const ads = await readFile('dist/app-ads.txt', 'utf8');
assert.ok(ads.split('\n').includes('google.com, pub-4706417285476926, DIRECT, f08c47fec0942fa0'), 'app-ads.txt sem a linha do AdMob');
for (const route of ['privacy/index.html', 'pt/privacy/index.html']) {
  const html = await readFile(`dist/${route}`, 'utf8');
  assert.ok(!/posthog/i.test(html), `${route}: PostHog na política`);
  for (const term of ['GameAnalytics', 'AdMob']) assert.ok(html.includes(term), `${route}: falta ${term}`);
}
const files = await readdir('dist', { recursive: true });
assert.ok(!files.some(file => file.endsWith('.js')), 'JavaScript publicado no navegador');
const pages = routes.filter(route => route !== '404.html').map(route => `${origin}/${route.replace('index.html', '')}`);
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort(), pages.sort(), 'sitemap.xml diferente das páginas');
const dates = [...sitemap.matchAll(/<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod><\/url>/g)].map(match => match[1]);
assert.equal(dates.length, pages.length, 'sitemap.xml: página sem lastmod');
for (const date of dates) assert.ok(new Date(date) <= new Date(), `sitemap.xml: lastmod inválido ou no futuro ${date}`);
const robots = await readFile('dist/robots.txt', 'utf8');
assert.ok(!/^Disallow/m.test(robots), 'robots.txt bloqueia páginas');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt sem o sitemap');
const llms = await readFile('dist/llms.txt', 'utf8');
assert.ok(llms.trimEnd().split('\n').length < 15, 'llms.txt com 15 linhas ou mais');
console.log(`${routes.length} páginas verificadas: links/assets, lojas, canonical, hreflang, seletor de idioma e JSON-LD, 404 fora da busca, sem JavaScript ou formulário. app-ads.txt, robots.txt, sitemap.xml e llms.txt conferidos.`);
