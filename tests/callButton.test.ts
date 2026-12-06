import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCallButton } from '../src/ui/callButton';

function press(el: HTMLElement): void { el.dispatchEvent(new Event('pointerdown')); }
function release(el: HTMLElement): void { el.dispatchEvent(new Event('pointerup')); }
const button = (root: HTMLElement) => root.querySelector('button')!;
const note = (root: HTMLElement) => root.querySelector('[data-testid="call-note"]')!.textContent ?? '';

describe('createCallButton', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('never dials in test mode, even after a long hold, and says so', () => {
    const dial = vi.fn();
    const root = createCallButton('112', true, 'en', dial);
    press(button(root));
    vi.advanceTimersByTime(3000);
    release(button(root));
    expect(dial).not.toHaveBeenCalled();
    expect(note(root)).toMatch(/Test mode/);
    expect(note(root)).toContain('112');
  });

  it('does not dial when released before 2 seconds', () => {
    const dial = vi.fn();
    const root = createCallButton('112', false, 'en', dial);
    press(button(root));
    vi.advanceTimersByTime(1500);
    release(button(root));
    vi.advanceTimersByTime(5000);
    expect(dial).not.toHaveBeenCalled();
    expect(note(root)).toMatch(/hold/i);
  });

  it('dials tel:<number> after a 2-second hold in live mode', () => {
    const dial = vi.fn();
    const root = createCallButton('112', false, 'en', dial);
    press(button(root));
    vi.advanceTimersByTime(1999);
    expect(dial).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dial).toHaveBeenCalledExactlyOnceWith('tel:112');
  });

  it('cancels the hold when the finger slides off', () => {
    const dial = vi.fn();
    const root = createCallButton('999', false, 'en', dial);
    press(button(root));
    vi.advanceTimersByTime(1000);
    button(root).dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(3000);
    expect(dial).not.toHaveBeenCalled();
  });

  it('shows the number on the button', () => {
    const root = createCallButton('911', true, 'en', vi.fn());
    expect(button(root).textContent).toContain('911');
  });
});
