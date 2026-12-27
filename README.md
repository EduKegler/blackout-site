# Voidy

Home, support and privacy pages for Voidy. Astro generates static HTML and CSS. There is no JavaScript in the browser, no external fonts, no analytics and no backend.

## Run

Node 22.12 or later.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321/`.

```sh
npm run check
npm run build:preview
npm run verify
npm run preview
```

`build:preview` is for local review only. `build` requires an owner, a contact, publication approval and a policy review in `site.config.json`. Do not publish a preview build.

## Content and policy

`src/pages/privacy.astro` (English, the default) and `src/pages/pt/privacy.astro` (Portuguese) are the source of the public policy, and the support and home pages follow the same pair.

Home and support also exist in Spanish, French, Hindi, Indonesian, Turkish and Vietnamese, the other languages of the game. `src/pages/[lang]` builds them from one text file per language in `src/locales`. The map names in `src/locales/index.ts` are the ones the game shows. When the English home or support text changes, change these files too. The policy is not translated: these pages link to the English one and say so.

The policy text comes from the game's code and SDKs on iPhone, iPad and Android: GameAnalytics and Sentry only after consent on first launch, AdMob with Apple's tracking prompt for adults on iOS and without personalization on Android, age on first launch, the No ads purchase and, on Android, Unity IAP. The policy has to match the Google Play Data safety form. When the game changes what it collects or shows, update both languages in the same PR and change the date in `site.config.json`.

Before publishing, Eduardo reviews the name, contact, text and how support runs, including the legal basis and deletion of messages.

`public/app-ads.txt` holds the AdMob line. AdMob looks for the file one subdomain level above the developer site, so for `voidy.kegler.dev` it reads `kegler.dev/app-ads.txt`: the root file lives on the personal site and needs the same line. [Google docs](https://support.google.com/admob/answer/9363762).

Remote operational config is not part of this site. It was removed from the app integration on 2026-10-01. Support and privacy links do not authorize any data collection.

## Publishing

Target: the public repository `EduKegler/blackout-site`, on the custom domain `voidy.kegler.dev`:

* `https://voidy.kegler.dev/`
* `https://voidy.kegler.dev/support/`
* `https://voidy.kegler.dev/privacy/`
* the same three in Portuguese, under `/pt/`
* home and support in six more languages, under `/es/`, `/fr/`, `/hi/`, `/id/`, `/tr/` and `/vi/`
* `https://voidy.kegler.dev/app-ads.txt`, `robots.txt`, `sitemap.xml` and `llms.txt`

Eduardo approved the policy and publication on 2026-10-01. The `.github/workflows/pages.yml` workflow only runs on manual dispatch, after merging to main. Settings → Pages → Source uses GitHub Actions. It only builds and publishes the site; it does not run the game's CI or review.

Approvals, domain and contact are recorded in `site.config.json`. The site sits at the domain root, with no repository prefix.

The domain comes from Settings → Pages → Custom domain, not from a `CNAME` file: with GitHub Actions publishing, that file is ignored. DNS for `kegler.dev` is on Vercel, with `CNAME voidy -> edukegler.github.io`. With the domain set, the old address at `edukegler.github.io/blackout-site/` redirects to it.

After deploying, check HTTPS and logged-out access on the three URLs, plus links, contact and content. Record the URLs in BLACK-144 and hand them to the app's distribution and integration. In App Store Connect, support goes in Support URL and the policy in Privacy Policy URL. Adding them to the app and the distribution package belongs to those components' tasks.

## Update and revert

Change content through a PR, run the local checks, merge and run the manual workflow. Change the date in `site.config.json` when the text changes.

To revert, open a PR with `git revert <commit>`, validate, merge and publish again. Do not rewrite history. Reverting content does not replace checking that the policy still matches the shipped app.

## Indexing

The site was hidden from search until the game was out. Now every page is open to search engines and only the 404 keeps `noindex`. Each page has a canonical URL, `hreflang` links to itself and to its translations (eight languages for home and support, two for privacy), and Open Graph and Twitter tags. The share images are `public/share.jpg` (English) and `public/share-pt.jpg` (Portuguese), both 1200x630 and made from the game's App Store icon. The game pictures in `public/screenshots` are the first three iPhone screenshots of the US (`en-`) and Brazilian (`pt-`) App Store listings. The six languages in `src/locales` use the English pictures, because the stores have none for them. The home pages also carry the App Store banner tag and JSON-LD with both store links.

Each game picture has five widths. The plain name is 780 px, for phones at 3x, and `-300`, `-460`, `-520` and `-600` are for smaller or less dense screens. All of them are resized from the original 1287x2796 store screenshots, never from the 780 px file. `sizes` in `src/components/Screenshots.astro` repeats the widths of `.screenshots` in `global.css`, so change both together.

The site icons are also made from the App Store icon. `public/apple-touch-icon.png` (180x180) is the whole picture. `public/favicon.ico` (32 and 48 px) and `public/icon-192.png` are a close crop of the face, so it still reads in a browser tab.

`robots.txt`, `sitemap.xml` and `llms.txt` are built from `src/pages`. When a page is added or removed, update `pages` in `src/site.ts`; `verify` compares the sitemap with the list of routes it checks. When a page's own text, links or images change, update its `lastmod` in the same list. It is written by hand, never taken from the build date.

Absolute URLs for the site's own pages and assets use `domain` from `site.config.json`. To move the site, change it there and in Settings → Pages. The store IDs are in the same file. External links do not send the page address as referrer.

## References

Checked on 2026-10-01: [Astro on Pages](https://docs.astro.build/en/guides/deploy/github/), [Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [GitHub privacy](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
