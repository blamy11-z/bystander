import { isLang, type Lang } from './i18n/langs';

export type { Lang };

export type Settings = {
  testMode: boolean;
  lang: Lang;
  country: string | null;
  /** The user answered the "switch language?" offer (either way). */
  langOffered: boolean;
};

const KEY = 'bystander.settings';

function defaults(): Settings {
  return { testMode: true, lang: 'en', country: null, langOffered: false };
}

export function getSettings(): Settings {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<Settings>;
    const merged = { ...base, ...saved };
    if (!isLang(merged.lang)) merged.lang = 'en';
    return merged;
  } catch {
    return base;
  }
}

export function setSettings(patch: Partial<Settings>): void {
  localStorage.setItem(KEY, JSON.stringify({ ...getSettings(), ...patch }));
}
