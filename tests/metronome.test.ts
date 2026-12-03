import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BREATHS_MS, startMetronome } from '../src/cpr/metronome';

describe('startMetronome', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('beats at 110/min and counts 1…30, continuously when breaths are off', () => {
    const m = startMetronome(110);
    const beats: number[] = [];
    m.onBeat((n) => beats.push(n));
    vi.advanceTimersByTime(60000);
    m.stop();
    expect(beats.length).toBeGreaterThanOrEqual(109);
    expect(beats.length).toBeLessThanOrEqual(111);
    expect(beats.slice(0, 3)).toEqual([1, 2, 3]);
    expect(beats[29]).toBe(30);
    expect(beats[30]).toBe(1);
    expect(beats).not.toContain(0);
  });

  it('with breaths on, signals a breath pause (0) after 30 and resumes at 1', () => {
    const m = startMetronome(110, { breaths: true });
    const beats: { n: number; t: number }[] = [];
    m.onBeat((n) => beats.push({ n, t: Date.now() }));
    vi.advanceTimersByTime(30000);
    m.stop();
    const pause = beats.findIndex((b) => b.n === 0);
    expect(pause).toBe(30);
    expect(beats[pause + 1].n).toBe(1);
    expect(beats[pause + 1].t - beats[pause].t).toBe(BREATHS_MS);
  });

  it('stops beating after stop()', () => {
    const m = startMetronome(110);
    const cb = vi.fn();
    m.onBeat(cb);
    vi.advanceTimersByTime(2000);
    m.stop();
    const n = cb.mock.calls.length;
    vi.advanceTimersByTime(5000);
    expect(cb).toHaveBeenCalledTimes(n);
  });
});
