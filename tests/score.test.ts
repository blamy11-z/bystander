import { describe, expect, it } from 'vitest';
import { scoreSession } from '../src/cpr/score';

describe('scoreSession', () => {
  it('60 compressions at 115/min with one 4-second pause', () => {
    const times: number[] = [];
    for (let i = 0; i < 30; i++) times.push(i * 520);
    const resume = times[29] + 4000;
    for (let i = 0; i < 30; i++) times.push(resume + i * 520);
    const s = scoreSession(times, times[59] + 520);
    expect(s.compressions).toBe(60);
    expect(s.longestPauseMs).toBeCloseTo(4000, 0);
    expect(s.avgRate).toBeCloseTo(115.4, 0);
    expect(s.inRangePct).toBe(100);
  });

  it('counts how much of the time the rate was in 100–120', () => {
    const times: number[] = [];
    for (let i = 0; i <= 10; i++) times.push(i * 545); // 10 intervals at ~110/min
    for (let i = 1; i <= 10; i++) times.push(5450 + i * 750); // 10 intervals at 80/min
    const s = scoreSession(times, 13000);
    expect(s.inRangePct).toBe(50);
  });

  it('includes hands-off time before the first and after the last compression', () => {
    expect(scoreSession([5000, 5500, 6000], 7000).longestPauseMs).toBe(5000);
    expect(scoreSession([0, 500, 1000], 9000).longestPauseMs).toBe(8000);
  });

  it('handles an empty session', () => {
    expect(scoreSession([], 10000)).toEqual({ avgRate: 0, inRangePct: 0, longestPauseMs: 10000, compressions: 0 });
  });
});
