import es from './es.json';
import fr from './fr.json';
import hi from './hi.json';
import id from './id.json';
import tr from './tr.json';
import vi from './vi.json';

// `{PRIVACY}` in `sup_settings` is where the support page puts the link to the policy.
export const strings = { es, fr, hi, id, tr, vi };
export type Locale = keyof typeof strings;
export const locales = Object.keys(strings) as Locale[];
