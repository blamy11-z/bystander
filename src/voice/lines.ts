import { en } from '../i18n/en';
import { ru } from '../i18n/ru';
import { SCENARIOS } from '../scenarios';
import { LANGS, type Lang } from '../i18n/langs';
import { de } from '../i18n/de';
import { es } from '../i18n/es';
import { fr } from '../i18n/fr';
import { pl } from '../i18n/pl';
import { pt } from '../i18n/pt';
import { uk } from '../i18n/uk';

/** Every i18n key that is spoken aloud rather than only shown. */
export const SPOKEN_KEYS = [
  'call.sayHold', 'timer.done', 'emergency.finished',
  'coach.say.faster', 'coach.say.slower', 'coach.say.good', 'coach.say.noHands', 'coach.say.breaths',
] as const;

/** Everything the app can say: the recordings in public/voice are made from this list. */
export function speakableLines(): { lang: Lang; text: string }[] {
  const out: { lang: Lang; text: string }[] = [];
  const seen = new Set<string>();
  const add = (lang: Lang, text: string): void => {
    const k = `${lang}|${text}`;
    if (!seen.has(k)) { seen.add(k); out.push({ lang, text }); }
  };
  const dicts = { en, es, fr, de, pt, pl, uk, ru };
  for (const lang of LANGS) {
    const dict = dicts[lang];
    for (const key of SPOKEN_KEYS) add(lang, dict[key]);
    for (const n of ['3', '2', '1']) add(lang, n);
    for (const s of Object.values(SCENARIOS)) {
      for (const step of s.steps) {
        add(lang, (step.say ?? step.text)[lang]);
        if (step.timer?.done) add(lang, step.timer.done[lang]);
      }
    }
  }
  return out;
}
