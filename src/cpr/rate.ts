export type Feedback = 'faster' | 'slower' | 'good' | 'no-hands' | 'none';

// EMA smoothing of the raw position: α = 0.35 per frame at 30 fps, expressed as a time
// constant so a slower phone or a 20 Hz video scan is smoothed the same amount per second.
const TAU_MS = -(1000 / 30) / Math.log(1 - 0.35);
const DETREND_MS = 1500;       // moving average removed to cancel slow drift (camera, body sway)
const RANGE_MS = 3000;         // window for the hysteresis threshold
const THRESHOLD = 0.25;        // hysteresis band width as a fraction of the recent peak-to-peak range
const MIN_RANGE = 0.01;        // below this the hands are resting, not compressing (normalised units)
const MIN_INTERVAL_MS = 300;   // > 200/min is not a compression
const MAX_INTERVAL_MS = 1500;  // < 40/min is a pause (e.g. rescue breaths), not a rate
const STALE_MS = 2000;         // no compression for this long → no current rate
const NO_HANDS_MS = 2000;      // wrists missing for this long → "no hands"
const HOLD_MS = 2000;          // a new hint must persist this long before it replaces the old one
const RATE_LOW = 100;
const RATE_HIGH = 120;

type Sample = { t: number; v: number };

/**
 * Counts chest compressions from the vertical wrist position of a pose model, one sample per
 * video frame. Smooth (EMA) → detrend (moving average) → Schmitt trigger at ±25 % of the
 * recent range. Rate = 60000 / median of the last 5 intervals within the current burst.
 */
export class RateCounter {
  private ema: number | null = null;
  private lastT: number | null = null;
  private smooth: Sample[] = [];
  private detrended: Sample[] = [];
  private armed = false;
  private prev: Sample | null = null;
  private events: number[] = [];
  private now = 0;
  private lastSeen: number | null = null;
  private stable: Feedback = 'none';
  private pending: { value: Feedback; since: number } | null = null;

  push(tMs: number, y: number | null): void {
    this.now = tMs;
    if (y !== null && Number.isFinite(y)) {
      this.lastSeen = tMs;
      this.track(tMs, y);
    }
    this.updateFeedback();
  }

  count(): number {
    return this.events.length;
  }

  times(): number[] {
    return [...this.events];
  }

  rate(): number | null {
    if (this.noHands()) return null;
    const last = this.events[this.events.length - 1];
    if (last === undefined || this.now - last > STALE_MS) return null;
    const intervals: number[] = [];
    for (let i = this.events.length - 1; i > 0 && intervals.length < 5; i--) {
      const d = this.events[i] - this.events[i - 1];
      if (d > MAX_INTERVAL_MS) break; // the burst started after a pause
      intervals.push(d);
    }
    if (intervals.length < 2) return null;
    intervals.sort((a, b) => a - b);
    const mid = intervals.length >> 1;
    const median = intervals.length % 2 ? intervals[mid] : (intervals[mid - 1] + intervals[mid]) / 2;
    return 60000 / median;
  }

  feedback(): Feedback {
    return this.stable;
  }

  private noHands(): boolean {
    return this.lastSeen === null ? this.now >= NO_HANDS_MS : this.now - this.lastSeen >= NO_HANDS_MS;
  }

  private track(t: number, y: number): void {
    const dt = this.lastT === null ? 1000 / 30 : Math.max(1, t - this.lastT);
    this.lastT = t;
    const alpha = 1 - Math.exp(-dt / TAU_MS);
    this.ema = this.ema === null ? y : this.ema + alpha * (y - this.ema);
    this.smooth.push({ t, v: this.ema });
    while (this.smooth.length && this.smooth[0].t < t - DETREND_MS) this.smooth.shift();
    const mean = this.smooth.reduce((s, p) => s + p.v, 0) / this.smooth.length;
    const d = this.ema - mean;

    this.detrended.push({ t, v: d });
    while (this.detrended.length && this.detrended[0].t < t - RANGE_MS) this.detrended.shift();
    let lo = Infinity;
    let hi = -Infinity;
    for (const p of this.detrended) { if (p.v < lo) lo = p.v; if (p.v > hi) hi = p.v; }
    const range = hi - lo;
    const prev = this.prev;
    this.prev = { t, v: d };
    if (range < MIN_RANGE) { this.armed = false; return; }

    const h = (THRESHOLD * range) / 2;
    if (d < -h) this.armed = true;
    else if (this.armed && d > h) {
      this.armed = false;
      // Interpolate the crossing between frames: at 30 fps a whole-frame timestamp
      // alone would quantise 130/min to either 129 or 138.
      const at = prev && prev.v < h && t - prev.t < 200 ? prev.t + ((h - prev.v) / (d - prev.v)) * (t - prev.t) : t;
      const last = this.events[this.events.length - 1];
      if (last === undefined || at - last >= MIN_INTERVAL_MS) this.events.push(at);
    }
  }

  private updateFeedback(): void {
    let raw: Feedback;
    if (this.noHands()) raw = 'no-hands';
    else {
      const r = this.rate();
      raw = r === null ? 'none' : r < RATE_LOW ? 'faster' : r > RATE_HIGH ? 'slower' : 'good';
    }
    // States without a rate switch at once; tempo hints must persist to avoid flicker.
    const isTempo = (f: Feedback) => f === 'faster' || f === 'slower' || f === 'good';
    if (!isTempo(raw) || !isTempo(this.stable)) {
      this.stable = raw;
      this.pending = null;
      return;
    }
    if (raw === this.stable) { this.pending = null; return; }
    if (this.pending?.value !== raw) this.pending = { value: raw, since: this.now };
    else if (this.now - this.pending.since >= HOLD_MS) { this.stable = raw; this.pending = null; }
  }
}
