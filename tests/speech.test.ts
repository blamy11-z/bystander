import { afterEach, describe, expect, it, vi } from 'vitest';
import { listen, speak } from '../src/voice/speech';

const w = window as unknown as Record<string, unknown>;

afterEach(() => {
  delete w.speechSynthesis;
  delete w.SpeechSynthesisUtterance;
  delete w.SpeechRecognition;
  delete w.webkitSpeechRecognition;
});

function fakeSynth() {
  const synth = { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [], speaking: false };
  w.speechSynthesis = synth;
  w.SpeechSynthesisUtterance = class { lang = ''; rate = 1; voice = null; constructor(public text: string) {} };
  return synth;
}

describe('speak', () => {
  it('cancels whatever is being said before each new phrase', () => {
    const synth = fakeSynth();
    speak('one', 'en');
    speak('two', 'en');
    expect(synth.cancel).toHaveBeenCalledTimes(2);
    expect(synth.speak).toHaveBeenCalledTimes(2);
    expect((synth.speak.mock.calls[1][0] as { text: string; lang: string })).toMatchObject({ text: 'two', lang: 'en-US' });
  });

  it('speaks with the best installed voice, not the first one listed', () => {
    const synth = fakeSynth();
    const voices = [
      { name: 'Albert', lang: 'en-US', localService: true, default: false },
      { name: 'Samantha', lang: 'en-US', localService: true, default: true },
    ];
    (synth as { getVoices: () => unknown[] }).getVoices = () => voices;
    speak('hello', 'en');
    expect((synth.speak.mock.calls[0][0] as { voice: { name: string } }).voice.name).toBe('Samantha');
  });

  it('does nothing when speech synthesis is missing', () => {
    expect(() => speak('hello', 'ru')).not.toThrow();
  });
});

describe('listen', () => {
  it('is a safe no-op without SpeechRecognition', () => {
    const onText = vi.fn();
    let stop: () => void = () => {};
    expect(() => { stop = listen(onText, 'en'); }).not.toThrow();
    expect(() => stop()).not.toThrow();
    expect(onText).not.toHaveBeenCalled();
  });

  it('passes recognised phrases on and ignores what the app itself is saying', () => {
    const synth = fakeSynth();
    let rec!: { onresult: (e: unknown) => void; lang: string; start: () => void; stop: () => void };
    w.webkitSpeechRecognition = class {
      lang = ''; continuous = false; interimResults = true;
      onresult: (e: unknown) => void = () => {}; onend: () => void = () => {}; onerror: () => void = () => {};
      constructor() { rec = this as never; }
      start() {} stop() {} abort() {}
    };
    const onText = vi.fn();
    const stop = listen(onText, 'ru');
    expect(rec.lang).toBe('ru-RU');
    const result = (text: string) => ({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })] });
    rec.onresult(result('подавился'));
    synth.speaking = true;
    rec.onresult(result('дальше'));
    expect(onText).toHaveBeenCalledExactlyOnceWith('подавился');
    stop();
  });
});
