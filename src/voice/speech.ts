import type { Lang } from '../settings';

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

export function canListen(): boolean {
  return recognitionCtor() !== undefined;
}

/** Says `text`, cutting off anything still being said, so a fast "next" never queues stale steps. */
export function speak(text: string, lang: Lang): void {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LOCALE[lang];
  u.rate = 1;
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
  if (voice) u.voice = voice;
  synth.speak(u);
}

export function stopSpeaking(): void {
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
    if (window.speechSynthesis?.speaking) return;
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
