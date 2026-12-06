import { getSettings, type Lang } from '../settings';
import { de } from './de';
import { en, type Key } from './en';
import { es } from './es';
import { fr } from './fr';
import { pl } from './pl';
import { pt } from './pt';
import { ru } from './ru';
import { uk } from './uk';

const dicts: Record<Lang, Record<Key, string>> = { en, es, fr, de, pt, pl, uk, ru };

export type { Key };
export { suggestLang } from './detect';
export { LANGS, LANG_NAME, LANG_LOCALE, isLang } from './langs';

export function t(key: Key, lang: Lang = getSettings().lang): string {
  return dicts[lang][key] ?? en[key];
}

/** t() with {placeholders} filled in. */
export function tf(key: Key, vars: Record<string, string | number>, lang?: Lang): string {
  return t(key, lang).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
