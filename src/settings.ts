export type Lang = 'en' | 'ru';

export type Settings = {
  testMode: boolean;
  lang: Lang;
  country: string | null;
};

import { detectLang } from './i18n/detect';

const KEY = 'bystander.settings';

function defaults(): Settings {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en';
  return { testMode: true, lang: detectLang(nav), country: null };
}

export function getSettings(): Settings {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<Settings>;
    return { ...base, ...saved };
  } catch {
    return base;
  }
}

export function setSettings(patch: Partial<Settings>): void {
  localStorage.setItem(KEY, JSON.stringify({ ...getSettings(), ...patch }));
}
