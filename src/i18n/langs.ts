/** Languages Bystander speaks, in the order shown in the language menu. */
export const LANGS = ['en', 'es', 'fr', 'de', 'pt', 'pl', 'uk', 'ru'] as const;
export type Lang = (typeof LANGS)[number];

/** Each language's own name for itself. */
export const LANG_NAME: Record<Lang, string> = {
  en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch',
  pt: 'Português', pl: 'Polski', uk: 'Українська', ru: 'Русский',
};

/** Locale for speech recognition and the fallback speech synthesis. */
export const LANG_LOCALE: Record<Lang, string> = {
  en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR', pl: 'pl-PL', uk: 'uk-UA', ru: 'ru-RU',
};

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (LANGS as readonly string[]).includes(v);
}
