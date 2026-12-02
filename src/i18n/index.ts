import { getSettings, type Lang } from '../settings';
import { en, type Key } from './en';
import { ru } from './ru';

const dicts: Record<Lang, Record<Key, string>> = { en, ru };

export type { Key };
export { detectLang } from './detect';

export function t(key: Key, lang: Lang = getSettings().lang): string {
  return dicts[lang][key] ?? en[key];
}
