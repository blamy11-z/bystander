import { describe, expect, it } from 'vitest';
import { clipKey } from '../src/voice/clipKey';
import { CLIPS } from '../src/voice/clips';
import { speakableLines } from '../src/voice/lines';

describe('recorded voice', () => {
  it('lists every phrase the app can say, in both languages', () => {
    const lines = speakableLines();
    const texts = lines.map((l) => `${l.lang}|${l.text}`);
    expect(texts).toContain('en|Faster.');
    expect(texts).toContain('ru|Быстрее.');
    expect(texts).toContain('en|Time is up.');
    expect(texts).toContain('en|3');
    // Two English steps share one Russian wording, so the counts may differ by a few.
    expect(lines.filter((l) => l.lang === 'en').length).toBeGreaterThan(60);
    expect(lines.filter((l) => l.lang === 'ru').length).toBeGreaterThan(60);
  });

  it('has a recording for every phrase (run python scripts/make-voice.py after changing any text)', () => {
    const missing = speakableLines().filter((l) => !CLIPS.has(clipKey(l.lang, l.text)));
    expect(missing).toEqual([]);
  });

  it('ships every recording as a file', () => {
    const files = new Set(Object.keys(import.meta.glob('../public/voice/*.mp3')).map((f) => f.slice(-12, -4)));
    for (const key of CLIPS) expect(files.has(key), key).toBe(true);
    expect(files.size).toBe(CLIPS.size);
  });

  it('gives different phrases different keys', () => {
    expect(clipKey('en', 'Faster.')).not.toBe(clipKey('en', 'Slower.'));
    expect(clipKey('en', '1')).not.toBe(clipKey('ru', '1'));
    expect(clipKey('en', 'Faster.')).toMatch(/^[0-9a-f]{8}$/);
  });
});
