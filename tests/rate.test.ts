import { describe, expect, it } from 'vitest';
import { RateCounter } from '../src/cpr/rate';

const FPS = 30;
const A = 0.06; // wrist travel in normalised image units (~6 % of frame height)

/** Deterministic PRNG so the noisy test never flakes. */
function rng(seed: number): () => number {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
}
function gauss(r: () => number): number {
  return Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
}

function feed(c: RateCounter, from: number, seconds: number, y: (t: number) => number | null): number {
  const n = Math.round(seconds * FPS);
  let t = from;
  for (let i = 0; i < n; i++) { t = from + (i * 1000) / FPS; c.push(t, y(t)); }
  return t + 1000 / FPS;
}
const sine = (bpm: number, noise = 0, seed = 1) => {
  const r = rng(seed);
  return (t: number) => 0.5 + A * Math.sin((2 * Math.PI * bpm * t) / 60000) + noise * A * gauss(r);
};

describe('RateCounter', () => {
  it('measures 110/min as good', () => {
    const c = new RateCounter();
    feed(c, 0, 20, sine(110));
    expect(c.rate()).toBeGreaterThanOrEqual(105);
    expect(c.rate()).toBeLessThanOrEqual(115);
    expect(c.feedback()).toBe('good');
    expect(c.count()).toBeGreaterThanOrEqual(34);
    expect(c.count()).toBeLessThanOrEqual(38);
  });

  it('asks to push faster at 80/min', () => {
    const c = new RateCounter();
    feed(c, 0, 20, sine(80));
    expect(c.rate()).toBeGreaterThan(74);
    expect(c.rate()).toBeLessThan(86);
    expect(c.feedback()).toBe('faster');
  });

  it('asks to slow down at 140/min', () => {
    const c = new RateCounter();
    feed(c, 0, 20, sine(140));
    expect(c.feedback()).toBe('slower');
  });

  it.each([1, 2, 3])('stays within ±6/min with noise σ = 0.15 × amplitude (seed %i)', (seed) => {
    const c = new RateCounter();
    feed(c, 0, 20, sine(110, 0.15, seed));
    expect(Math.abs((c.rate() ?? 0) - 110)).toBeLessThanOrEqual(6);
  });

  it('reports no-hands after 2 s without wrists', () => {
    const c = new RateCounter();
    const t = feed(c, 0, 10, sine(110));
    feed(c, t, 2.1, () => null);
    expect(c.feedback()).toBe('no-hands');
    expect(c.rate()).toBeNull();
  });

  it('a short dropout of the wrists is not no-hands', () => {
    const c = new RateCounter();
    const t = feed(c, 0, 10, sine(110));
    feed(c, t, 0.5, () => null);
    expect(c.feedback()).not.toBe('no-hands');
  });

  it('30:2 pauses produce no false rate and the rate is right after resuming', () => {
    const c = new RateCounter();
    let t = 0;
    for (let cycle = 0; cycle < 3; cycle++) {
      t = feed(c, t, 30 * (60 / 110), sine(110));
      t = feed(c, t, 3.9, () => 0.5); // breaths: hands still on the chest
      expect(c.rate()).toBeNull();
      expect(c.feedback()).toBe('none');
    }
    t = feed(c, t, 4, sine(110));
    expect(c.rate()).toBeGreaterThanOrEqual(104);
    expect(c.rate()).toBeLessThanOrEqual(116);
  });

  it('counts nothing while hands rest still with camera jitter', () => {
    const c = new RateCounter();
    const r = rng(7);
    feed(c, 0, 10, () => 0.5 + 0.001 * gauss(r));
    expect(c.count()).toBe(0);
    expect(c.rate()).toBeNull();
  });

  it('records compression times', () => {
    const c = new RateCounter();
    feed(c, 0, 10, sine(120));
    const times = c.times();
    expect(times.length).toBe(c.count());
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1]);
  });
});
