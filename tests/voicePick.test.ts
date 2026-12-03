import { describe, expect, it } from 'vitest';
import { pickVoice, type VoiceLike } from '../src/voice/pickVoice';

const v = (name: string, lang: string, localService = true, isDefault = false): VoiceLike =>
  ({ name, lang, localService, default: isDefault });

describe('pickVoice', () => {
  it('never picks an iOS novelty or robotic voice when a normal one exists', () => {
    const voices = [v('Albert', 'en-US'), v('Bad News', 'en-US'), v('Bubbles', 'en-US'), v('Eddy (English (US))', 'en-US'),
      v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Zarvox', 'en-US')];
    expect(pickVoice(voices, 'en', true)?.name).toBe('Samantha');
  });

  it('prefers an enhanced or premium voice', () => {
    const voices = [v('Samantha', 'en-US'), v('Ava (Premium)', 'en-US'), v('Daniel (Enhanced)', 'en-GB')];
    expect(pickVoice(voices, 'en', true)?.name).toBe('Ava (Premium)');
  });

  it('prefers natural online voices over old desktop ones while online', () => {
    const voices = [v('Microsoft David Desktop - English (United States)', 'en-US'),
      v('Microsoft Ava Online (Natural) - English (United States)', 'en-US', false),
      v('Google US English', 'en-US', false)];
    expect(pickVoice(voices, 'en', true)?.name).toContain('Natural');
  });

  it('only uses voices that work without network when offline', () => {
    const voices = [v('Google US English', 'en-US', false), v('Microsoft Zira Desktop - English (United States)', 'en-US')];
    expect(pickVoice(voices, 'en', false)?.name).toContain('Zira');
  });

  it('matches the language, also with underscores (older Android)', () => {
    const voices = [v('Samantha', 'en-US'), v('Milena', 'ru_RU')];
    expect(pickVoice(voices, 'ru', true)?.name).toBe('Milena');
  });

  it('prefers the main locale (en-US) over others of the same quality', () => {
    const voices = [v('Karen', 'en-AU'), v('Samantha', 'en-US'), v('Daniel', 'en-GB')];
    expect(pickVoice(voices, 'en', true)?.name).toBe('Samantha');
  });

  it('returns undefined when no voice speaks the language', () => {
    expect(pickVoice([v('Samantha', 'en-US')], 'ru', true)).toBeUndefined();
  });
});
