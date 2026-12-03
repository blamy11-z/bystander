import type { Lang } from '../settings';
import { audioContext } from '../audio';
import { clipKey } from './clipKey';
import { CLIPS } from './clips';
import { pickVoice } from './pickVoice';

const LOCALE: Record<Lang, string> = { en: 'en-US', ru: 'ru-RU' };

type RecResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type Rec = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecResult> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  start(): void; stop(): void; abort(): void;
};
type RecCtor = new () => Rec;

function recognitionCtor(): RecCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// Chrome fills the voice list asynchronously; asking once at startup means the first spoken
// step already gets the chosen voice instead of the browser default.
if (typeof window !== 'undefined') window.speechSynthesis?.getVoices();

export function canListen(): boolean {
  return recognitionCtor() !== undefined;
}

const buffers = new Map<string, Promise<AudioBuffer>>();
let current: { source?: AudioBufferSourceNode } | null = null;

function loadClip(c: AudioContext, key: string): Promise<AudioBuffer> {
  let p = buffers.get(key);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}voice/${key}.mp3`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then((data) => c.decodeAudioData(data));
    p.catch(() => buffers.delete(key));
    buffers.set(key, p);
  }
  return p;
}

function speakWithSynth(text: string, lang: Lang): void {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LOCALE[lang];
  u.rate = 1;
  const voice = pickVoice(synth.getVoices(), lang, navigator.onLine !== false);
  if (voice) u.voice = voice;
  synth.speak(u);
}

/**
 * Says `text`, cutting off anything still being said, so a fast "next" never queues stale steps.
 * Every fixed phrase of the app is recorded with a neural voice (public/voice, cached offline);
 * the device's own speech synthesis is only the fallback, for example while iOS still keeps
 * audio locked before the first tap.
 */
export function speak(text: string, lang: Lang): void {
  stopSpeaking();
  const key = clipKey(lang, text);
  const c = CLIPS.has(key) ? audioContext() : null;
  if (!c || c.state !== 'running') { speakWithSynth(text, lang); return; }
  const mine: { source?: AudioBufferSourceNode } = {};
  current = mine;
  loadClip(c, key).then((buffer) => {
    if (current !== mine) return;
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.connect(c.destination);
    src.onended = () => { if (current === mine) current = null; };
    mine.source = src;
    src.start();
  }).catch(() => {
    if (current !== mine) return;
    current = null;
    speakWithSynth(text, lang);
  });
}

/** True while the app is talking, recording or synthesized, so the microphone can ignore it. */
export function isSpeaking(): boolean {
  return current !== null || window.speechSynthesis?.speaking === true;
}

export function stopSpeaking(): void {
  if (current) {
    const old = current;
    current = null;
    try { old.source?.stop(); } catch { /* already ended */ }
  }
  window.speechSynthesis?.cancel();
}

/**
 * Listens continuously and passes each final phrase to `onText`. Phrases heard while the app
 * itself is speaking are dropped: the microphone would otherwise hear our own instructions.
 * Returns a stop function. Without SpeechRecognition (Firefox, some WebViews) it is a no-op
 * that calls `onUnavailable`, and the screen falls back to buttons.
 */
export function listen(onText: (text: string) => void, lang: Lang, onUnavailable?: () => void): () => void {
  const Ctor = recognitionCtor();
  if (!Ctor) { onUnavailable?.(); return () => {}; }
  let stopped = false;
  let rec: Rec;
  try {
    rec = new Ctor();
  } catch {
    onUnavailable?.();
    return () => {};
  }
  rec.lang = LOCALE[lang];
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = (e) => {
    if (isSpeaking()) return;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal && r[0]) onText(r[0].transcript.trim());
    }
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      stopped = true;
      onUnavailable?.();
    }
  };
  // Browsers end recognition after a pause; keep it alive while the screen is open.
  rec.onend = () => {
    if (stopped) return;
    try { rec.start(); } catch { /* already running */ }
  };
  try { rec.start(); } catch { onUnavailable?.(); }
  return () => {
    stopped = true;
    try { rec.abort(); } catch { /* never started */ }
  };
}
