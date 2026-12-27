import { readFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import site from '../site.config.json' with { type: 'json' };

const base = '/';
const origin = `https://${site.domain}`;
const stores = [`https://apps.apple.com/app/id${site.appStoreId}`, `https://play.google.com/store/apps/details?id=${site.googlePlayId}`];
const routes = ['index.html', 'support/index.html', 'privacy/index.html', '404.html', 'pt/index.html', 'pt/support/index.html', 'pt/privacy/index.html'];
for (const route of routes) {
  const html = await readFile(`dist/${route}`, 'utf8');
  const portuguese = route.startsWith('pt/');
  const prefix = portuguese ? `${base}pt/` : base;
  assert.match(html, portuguese ? /<html lang="pt-BR"/ : /<html lang="en"/);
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
    const english = path.replace('/pt/', '/');
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`), `${route}: canonical`);
    assert.ok(html.includes(`<meta property="og:url" content="${origin}${path}">`), `${route}: og:url`);
    for (const [hreflang, target] of [['en', english], ['pt-BR', `/pt${english}`], ['x-default', english]]) {
      assert.ok(html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${origin}${target}">`), `${route}: hreflang ${hreflang}`);
    }
    assert.ok(html.includes(`<meta property="og:image" content="${origin}/${portuguese ? 'share-pt.jpg' : 'share.jpg'}">`), `${route}: og:image`);
    assert.match(html, /<meta property="og:image:alt" content="[^"]+">/);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `${route}: twitter:card`);
    const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.ok(description.length <= 155, `${route}: descrição com ${description.length} caracteres`);
  }
  if (['index.html', 'pt/index.html'].includes(route)) {
    const [game, ...others] = data.map(match => JSON.parse(match[1]));
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Voidy', url: `${origin}/` };
    assert.deepEqual(others, portuguese ? [] : [website], `${route}: JSON-LD do site`);
    assert.deepEqual(game.offers.map(offer => offer.url), stores);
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
  for (const path of [prefix, `${prefix}support/`, `${prefix}privacy/`]) {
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
console.log('Sete páginas verificadas: links/assets, lojas, canonical, hreflang e JSON-LD, 404 fora da busca, sem JavaScript ou formulário. app-ads.txt, robots.txt, sitemap.xml e llms.txt conferidos.');
