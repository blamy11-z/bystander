import { click } from '../audio';

/** Pause for two rescue breaths; ERC 2025 BLS: interruptions as short as possible (< 10 s). */
export const BREATHS_MS = 5000;

export type Metronome = {
  stop(): void;
  /** n = 1…30 for compressions; n = 0 starts the breath pause (only when breaths are on). */
  onBeat(cb: (n: number) => void): void;
  setBreaths(on: boolean): void;
  setSound(on: boolean): void;
};

/**
 * A drift-free beat: each beat is scheduled from the start time, not from the previous
 * timeout, so a busy main thread delays one tick but never slows the tempo.
 */
export function startMetronome(bpm = 110, opts: { breaths?: boolean; sound?: boolean } = {}): Metronome {
  const period = 60000 / bpm;
  let breaths = opts.breaths ?? false;
  let sound = opts.sound ?? true;
  let n = 0;
  let epoch = Date.now();
  let beatsSinceEpoch = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const listeners: ((n: number) => void)[] = [];
  const emit = (v: number): void => { for (const l of listeners) l(v); };

  const schedule = (delay: number): void => {
    if (stopped) return;
    timer = setTimeout(beat, Math.max(0, delay));
  };

  function beat(): void {
    if (stopped) return;
    if (n === 30 && breaths) {
      n = 0;
      emit(0);
      epoch = Date.now() + BREATHS_MS;
      beatsSinceEpoch = 0;
      schedule(BREATHS_MS);
      return;
    }
    n = n === 30 ? 1 : n + 1;
    if (sound) click(n === 1);
    emit(n);
    beatsSinceEpoch++;
    schedule(epoch + beatsSinceEpoch * period - Date.now());
  }

  schedule(0);
  return {
    stop: () => { stopped = true; clearTimeout(timer); },
    onBeat: (cb) => { listeners.push(cb); },
    setBreaths: (on) => { breaths = on; },
    setSound: (on) => { sound = on; },
  };
}
