import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepAwake } from '../src/ui/wakeLock';

type Lock = { release: ReturnType<typeof vi.fn> };

function fakeWakeLock(): { resolve: () => void; lock: Lock; request: ReturnType<typeof vi.fn> } {
  const lock: Lock = { release: vi.fn(() => Promise.resolve()) };
  let resolve = (): void => {};
  const request = vi.fn(() => new Promise<Lock>((r) => { resolve = () => r(lock); }));
  Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
  return { resolve: () => resolve(), lock, request };
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock');
});

describe('keepAwake', () => {
  it('asks for a screen wake lock and releases it', async () => {
    const w = fakeWakeLock();
    const release = keepAwake();
    expect(w.request).toHaveBeenCalledWith('screen');
    w.resolve();
    await Promise.resolve();
    await Promise.resolve();
    release();
    expect(w.lock.release).toHaveBeenCalledTimes(1);
  });

  it('releases a lock that arrives after the screen was already left', async () => {
    const w = fakeWakeLock();
    const release = keepAwake();
    release();
    w.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(w.lock.release).toHaveBeenCalledTimes(1);
  });

  it('does nothing where the Wake Lock API is missing', () => {
    expect(() => keepAwake()()).not.toThrow();
  });
});
