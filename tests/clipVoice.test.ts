import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Src = { buffer: unknown; onended: (() => void) | null; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; connect: () => void };
const sources: Src[] = [];
const ctx = {
  state: 'running',
  destination: {},
  decodeAudioData: vi.fn(async () => ({ duration: 1 })),
  createBufferSource: (): Src => {
    const s: Src = { buffer: null, onended: null, start: vi.fn(), stop: vi.fn(), connect: () => {} };
    sources.push(s);
    return s;
  },
};
vi.mock('../src/audio', () => ({ audioContext: () => ctx }));

const { speak, stopSpeaking, isSpeaking } = await import('../src/voice/speech');

const w = window as unknown as Record<string, unknown>;
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
let synth: { cancel: ReturnType<typeof vi.fn>; speak: ReturnType<typeof vi.fn>; getVoices: () => never[]; speaking: boolean };

beforeEach(() => {
  sources.length = 0;
  ctx.state = 'running';
  synth = { cancel: vi.fn(), speak: vi.fn(), getVoices: () => [], speaking: false };
  w.speechSynthesis = synth;
  w.SpeechSynthesisUtterance = class { lang = ''; rate = 1; voice = null; constructor(public text: string) {} };
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })));
});

afterEach(() => {
  stopSpeaking();
  vi.unstubAllGlobals();
  delete w.speechSynthesis;
  delete w.SpeechSynthesisUtterance;
});

describe('speak with recorded phrases', () => {
  it('plays the recording of a known phrase instead of the robot voice', async () => {
    speak('Faster.', 'en');
    await flush();
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/voice\/[0-9a-f]{8}\.mp3$/));
    expect(sources).toHaveLength(1);
    expect(sources[0].start).toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();
  });

  it('uses speech synthesis for a phrase that has no recording', () => {
    speak('Something never recorded', 'en');
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('counts as speaking from the request until the recording ends', async () => {
    speak('Slower.', 'en');
    expect(isSpeaking()).toBe(true);
    await flush();
    sources[0].onended?.();
    expect(isSpeaking()).toBe(false);
  });

  it('cuts off the previous phrase when a new one starts', async () => {
    speak('Faster.', 'en');
    await flush();
    speak('Slower.', 'en');
    expect(sources[0].stop).toHaveBeenCalled();
    await flush();
    expect(sources).toHaveLength(2);
  });

  it('drops a phrase that was replaced before it finished loading', async () => {
    speak('Faster.', 'en');
    speak('Быстрее.', 'ru');
    await flush();
    expect(sources).toHaveLength(1);
  });

  it('falls back to speech synthesis if the recording cannot be loaded', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    speak('Good. Keep going.', 'en'); // not loaded by an earlier test
    await flush();
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it('falls back to speech synthesis while audio is still locked (iOS before the first tap)', () => {
    ctx.state = 'suspended';
    speak('Faster.', 'en');
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });
});
