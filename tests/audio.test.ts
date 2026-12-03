import { afterEach, describe, expect, it, vi } from 'vitest';

const w = window as unknown as Record<string, unknown>;

afterEach(() => {
  delete w.AudioContext;
  Reflect.deleteProperty(navigator, 'audioSession');
  vi.resetModules();
});

function fakeContext(): { resume: ReturnType<typeof vi.fn>; state: string } {
  const c = { state: 'suspended', resume: vi.fn(async () => {}) };
  w.AudioContext = function AudioContext() { return c; };
  return c;
}

describe('unlockAudioOnGesture', () => {
  it('keeps trying on each touch until audio runs, then stops listening', async () => {
    const c = fakeContext();
    const { unlockAudioOnGesture } = await import('../src/audio');
    unlockAudioOnGesture();
    window.dispatchEvent(new Event('pointerdown'));
    expect(c.resume).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('pointerdown')); // iOS refused the first time
    expect(c.resume).toHaveBeenCalledTimes(2);
    c.state = 'running';
    window.dispatchEvent(new Event('pointerdown'));
    window.dispatchEvent(new Event('pointerdown'));
    expect(c.resume).toHaveBeenCalledTimes(2);
  });

  it('asks iOS to play through the silent switch', async () => {
    fakeContext();
    const session = { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', { value: session, configurable: true });
    const { unlockAudio } = await import('../src/audio');
    unlockAudio();
    expect(session.type).toBe('playback');
  });
});
