import type { Lang } from '../settings';

/** File name of a recorded phrase: FNV-1a of "lang|text", 8 hex digits. */
export function clipKey(lang: Lang, text: string): string {
  let h = 0x811c9dc5;
  const s = `${lang}|${text}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
