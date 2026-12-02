import type { Lang } from '../settings';

// Ukrainian and Belarusian speakers usually read Russian better than English.
export function detectLang(navLang: string): Lang {
  return /^(ru|uk|be)\b/i.test(navLang) ? 'ru' : 'en';
}
