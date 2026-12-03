export type SessionScore = { avgRate: number; inRangePct: number; longestPauseMs: number; compressions: number };

const PAUSE_MS = 1500; // an interval longer than this is a pause, not part of the rhythm

/**
 * Summary of a practice session. Rate statistics use only in-rhythm intervals; the longest
 * pause includes hands-off time before the first and after the last compression.
 */
export function scoreSession(compressionTimesMs: number[], durationMs: number): SessionScore {
  const t = compressionTimesMs;
  if (t.length === 0) return { avgRate: 0, inRangePct: 0, longestPauseMs: durationMs, compressions: 0 };

  let longest = Math.max(t[0], durationMs - t[t.length - 1]);
  const rhythm: number[] = [];
  for (let i = 1; i < t.length; i++) {
    const d = t[i] - t[i - 1];
    longest = Math.max(longest, d);
    if (d <= PAUSE_MS) rhythm.push(d);
  }
  if (rhythm.length === 0) return { avgRate: 0, inRangePct: 0, longestPauseMs: longest, compressions: t.length };

  const mean = rhythm.reduce((a, b) => a + b, 0) / rhythm.length;
  const inRange = rhythm.filter((d) => { const r = 60000 / d; return r >= 100 && r <= 120; }).length;
  return {
    avgRate: Math.round((60000 / mean) * 10) / 10,
    inRangePct: Math.round((inRange / rhythm.length) * 100),
    longestPauseMs: longest,
    compressions: t.length,
  };
}
