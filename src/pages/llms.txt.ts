import type { APIRoute } from 'astro';
import { appStoreUrl, googlePlayUrl } from '../site';

export const GET: APIRoute = ({ site }) => new Response(`# Voidy

> Black hole game for iPhone, iPad and Android. Swallow the city, grow and devour smaller rivals before time runs out.

Three maps, fifteen rivals per match. You can play offline without an account. Free, with ads between matches.

- [Home](${new URL('/', site)}): also in [Portuguese](${new URL('/pt/', site)})
- [App Store](${appStoreUrl})
- [Google Play](${googlePlayUrl})
- [Support](${new URL('/support/', site)})
- [Privacy policy](${new URL('/privacy/', site)})
`);
