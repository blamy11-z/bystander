let ctx: AudioContext | null = null;

/**
 * One shared AudioContext. iOS only lets audio start inside a user gesture, so main.ts calls
 * unlockAudio() on the first touch anywhere; later clicks then play without a gesture.
 */
export function audioContext(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try { ctx = new Ctor(); } catch { return null; }
  return ctx;
}

export function unlockAudio(): void {
  // iOS 16.4+: play through the silent switch, like a media app. Instructions in an emergency
  // must be heard even if the phone was left on silent.
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session) { try { session.type = 'playback'; } catch { /* not allowed */ } }
  const c = audioContext();
  if (c && c.state !== 'running') void c.resume().catch(() => {});
}

/** Unlocks audio on every touch until it is actually running, then stops listening. */
export function unlockAudioOnGesture(): void {
  const events = ['pointerdown', 'touchend', 'keydown'] as const;
  const handler = (): void => {
    unlockAudio();
    if (audioContext()?.state === 'running') for (const ev of events) window.removeEventListener(ev, handler, true);
  };
  for (const ev of events) window.addEventListener(ev, handler, true);
}

let noise: AudioBuffer | null = null;

/**
 * A soft woodblock "tok": a sine that drops in pitch, plus a 12 ms burst of filtered noise for
 * the attack. A plain tone at a fixed pitch reads as a beep or a whistle; the pitch drop is what
 * makes it sound like something being struck. The accented tick is a little higher.
 */
export function click(accent = false): void {
  const c = audioContext();
  if (!c || c.state !== 'running') return;
  const t = c.currentTime;
  const out = c.createGain();
  out.gain.value = 0.55;
  out.connect(c.destination);

  const osc = c.createOscillator();
  const body = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = accent ? 1150 : 900;
  osc.frequency.setValueAtTime(osc.frequency.value, t);
  osc.frequency.exponentialRampToValueAtTime(accent ? 640 : 500, t + 0.03);
  body.gain.setValueAtTime(0.0001, t);
  body.gain.exponentialRampToValueAtTime(1, t + 0.002);
  body.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  osc.connect(body).connect(out);
  osc.start(t);
  osc.stop(t + 0.08);

  if (!noise) {
    noise = c.createBuffer(1, Math.ceil(c.sampleRate * 0.012), c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  const src = c.createBufferSource();
  src.buffer = noise;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 2400;
  band.Q.value = 1.2;
  const tap = c.createGain();
  tap.gain.value = 0.35;
  src.connect(band).connect(tap).connect(out);
  src.start(t);
}
