import es from './es.json';
import fr from './fr.json';
import hi from './hi.json';
import id from './id.json';
import tr from './tr.json';
import vi from './vi.json';

// Map names as the game shows them in each language (Assets/Localization in the game's repo).
const maps = {
  es: { CITY: 'Neon Harbor', XMAS: 'Ciudad Navideña', FARM: 'Granja' },
  fr: { CITY: 'Neon Harbor', XMAS: 'Ville de Noël', FARM: 'Ferme' },
  hi: { CITY: 'Neon Harbor', XMAS: 'क्रिसमस नगर', FARM: 'खेत' },
  id: { CITY: 'Neon Harbor', XMAS: 'Kota Natal', FARM: 'Pertanian' },
  tr: { CITY: 'Neon Harbor', XMAS: 'Noel Şehri', FARM: 'Çiftlik' },
  vi: { CITY: 'Neon Harbor', XMAS: 'Thành phố Giáng sinh', FARM: 'Nông trại' },
};

const files = { es, fr, hi, id, tr, vi };
export type Locale = keyof typeof files;
export const locales = Object.keys(files) as Locale[];

const fill = (text: string, names: Record<string, string>) => text.replace(/\{(CITY|XMAS|FARM)\}/g, (_, key) => names[key]);

// `{PRIVACY}` stays in the text: the support page puts a link there.
export const strings = (lang: Locale) =>
  Object.fromEntries(Object.entries(files[lang]).map(([key, text]) => [key, fill(text, maps[lang])])) as typeof es;
