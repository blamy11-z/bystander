import { describe, expect, it } from 'vitest';
import { signalFromLandmarks, type Landmark } from '../src/cpr/signal';

function pose(over: Partial<Record<number, Landmark>>): Landmark[] {
  const lm: Landmark[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.9 }));
  for (const [i, v] of Object.entries(over)) lm[Number(i)] = v!;
  return lm;
}

describe('signalFromLandmarks', () => {
  it('moves down when the arms push down with straight elbows (wrists and shoulders together)', () => {
    const up = signalFromLandmarks(pose({ 11: { x: 0.4, y: 0.30 }, 12: { x: 0.6, y: 0.30 }, 15: { x: 0.48, y: 0.60 }, 16: { x: 0.52, y: 0.60 } }))!;
    const down = signalFromLandmarks(pose({ 11: { x: 0.4, y: 0.34 }, 12: { x: 0.6, y: 0.34 }, 15: { x: 0.48, y: 0.64 }, 16: { x: 0.52, y: 0.64 } }))!;
    expect(down - up).toBeCloseTo(0.04, 5);
  });

  it('is null when the wrists are not visible', () => {
    expect(signalFromLandmarks(pose({ 15: { x: 0.5, y: 0.6, visibility: 0.2 }, 16: { x: 0.5, y: 0.6, visibility: 0.3 } }))).toBeNull();
    expect(signalFromLandmarks(undefined)).toBeNull();
  });

  it('uses the wrists alone when the shoulders are out of frame', () => {
    const v = signalFromLandmarks(pose({ 11: { x: 0, y: 0, visibility: 0.1 }, 12: { x: 0, y: 0, visibility: 0.1 }, 15: { x: 0.5, y: 0.7 }, 16: { x: 0.5, y: 0.7 } }));
    expect(v).toBeCloseTo(0.7, 5);
  });
});
