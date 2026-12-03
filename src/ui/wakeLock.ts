type WakeLock = { release(): Promise<void> };

/**
 * Keeps the screen on while a screen is open (steps, CPR, practice). Returns the release function.
 * A lock granted after the screen was already left is released at once. Skipped where unsupported.
 */
export function keepAwake(): () => void {
  let lock: WakeLock | null = null;
  let released = false;
  const nav = navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<WakeLock> } };
  nav.wakeLock?.request('screen').then((l) => { if (released) void l.release(); else lock = l; }).catch(() => {});
  return () => { released = true; void lock?.release().catch(() => {}); };
}
