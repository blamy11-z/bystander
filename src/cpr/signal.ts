export type Landmark = { x: number; y: number; visibility?: number };

// BlazePose indices.
export const L_SHOULDER = 11, R_SHOULDER = 12, L_ELBOW = 13, R_ELBOW = 14, L_WRIST = 15, R_WRIST = 16;
const MIN_VISIBILITY = 0.5;

const visible = (p: Landmark | undefined): p is Landmark => !!p && (p.visibility ?? 1) >= MIN_VISIBILITY;

/**
 * Vertical position that follows the compressions. With straight arms (as taught), the
 * shoulders travel down with the wrists, so their *difference* barely moves; the *mean* of
 * wrists and shoulders carries the full motion and averages out landmark jitter. Slow drift
 * (camera tilt, body sway) is removed later by RateCounter's detrending.
 */
export function signalFromLandmarks(lm: Landmark[] | undefined): number | null {
  if (!lm) return null;
  const wrists = [lm[L_WRIST], lm[R_WRIST]].filter(visible);
  if (wrists.length === 0) return null;
  const pts = [...wrists, ...[lm[L_SHOULDER], lm[R_SHOULDER]].filter(visible)];
  return pts.reduce((s, p) => s + p.y, 0) / pts.length;
}
