import { isLang, type Lang } from './langs';

/**
 * Bystander always starts in English. If the browser prefers another language the app
 * speaks, the home screen offers it once. Belarusian speakers are offered Russian.
 */
export function suggestLang(navLangs: readonly string[]): Lang | null {
  for (const l of navLangs) {
    const base = l.split(/[-_]/)[0]?.toLowerCase();
    const lang = base === 'be' ? 'ru' : base;
    if (lang === 'en') return null;
    if (isLang(lang)) return lang;
  }
  return null;
}
