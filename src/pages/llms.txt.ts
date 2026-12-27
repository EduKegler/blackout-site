import type { APIRoute } from 'astro';
import { appStoreUrl, googlePlayUrl, languages } from '../site';

const englishNames = new Intl.DisplayNames('en', { type: 'language' });
const others = Object.entries(languages).filter(([code]) => code !== 'en');

export const GET: APIRoute = ({ site }) => new Response(`# Voidy

> Black hole game for iPhone, iPad and Android. Swallow the city, grow and devour smaller rivals before time runs out.

Three maps, fifteen rivals per match. You can play offline without an account. Free, with ads between matches.

- [Home](${new URL('/', site)}): also in ${others.map(([code, { prefix }]) => `[${englishNames.of(code)}](${new URL(`${prefix}/`, site)})`).join(', ')}
- [App Store](${appStoreUrl})
- [Google Play](${googlePlayUrl})
- [Support](${new URL('/support/', site)})
- [Privacy policy](${new URL('/privacy/', site)})
`);
