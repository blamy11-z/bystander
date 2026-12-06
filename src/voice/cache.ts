import type { Lang } from '../i18n/langs';
import { CLIPS_BY_LANG } from './clips';

export const VOICE_CACHE = 'bystander-voice';

/**
 * Saves every recorded phrase of `lang` for offline use, a few at a time, skipping what is
 * already saved. The service worker serves this cache first (vite.config.ts), so the voice
 * works without internet in the language the person chose.
 */
export async function cacheVoice(lang: Lang): Promise<void> {
  if (typeof caches === 'undefined' || navigator.onLine === false) return;
  try {
    const cache = await caches.open(VOICE_CACHE);
    const queue = (CLIPS_BY_LANG[lang] ?? []).map((k) => `${import.meta.env.BASE_URL}voice/${k}.mp3`);
    const worker = async (): Promise<void> => {
      for (let url = queue.shift(); url; url = queue.shift()) {
        if (!(await cache.match(url))) await cache.add(url).catch(() => undefined);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    document.documentElement.dataset.voiceCached = lang;
  } catch {
    // Storage full or blocked (private mode): the voice still plays online.
  }
}
