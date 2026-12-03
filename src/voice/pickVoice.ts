import type { Lang } from '../settings';

export type VoiceLike = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService' | 'default'>;

const MAIN_LOCALE: Record<Lang, string> = { en: 'en-us', ru: 'ru-ru' };

// Joke and robotic voices that iOS and macOS list next to normal ones (Eloquence and classic
// MacinTalk). Picking one of them in an emergency would be worse than no voice at all.
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

function score(v: VoiceLike, lang: Lang, online: boolean): number {
  const name = v.name;
  let s = 0;
  if (/natural|neural|premium/i.test(name)) s += 40;
  else if (/enhanced|siri/i.test(name)) s += 30;
  else if (/google/i.test(name)) s += 20;
  if (/desktop/i.test(name)) s -= 10;
  if (v.lang.toLowerCase().replace('_', '-') === MAIN_LOCALE[lang]) s += 5;
  if (v.localService) s += 2;
  if (v.default) s += 1;
  if (!online && !v.localService) s -= 1000;
  return s;
}

/**
 * The best-sounding installed voice for `lang`. Network voices (Google, Edge "Natural") only
 * count while online: offline they fail silently, and a voice that works beats a nicer one.
 */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], lang: Lang, online: boolean): T | undefined {
  const usable = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(lang) && !NOVELTY.test(v.name));
  let best: T | undefined;
  let bestScore = -Infinity;
  for (const v of usable) {
    const s = score(v, lang, online);
    if (s > bestScore) { best = v; bestScore = s; }
  }
  if (best && bestScore <= -1000) return undefined;
  return best;
}
