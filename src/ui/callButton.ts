import { tf } from '../i18n';
import type { Lang } from '../settings';
import { h } from './dom';
import { icon } from './icons';

export const HOLD_MS = 2000;

const defaultDial = (url: string): void => { location.href = url; };

/**
 * The emergency call button. Calling needs a 2-second hold, so a pocket tap or a stray touch
 * never dials. In test mode the hold only shows a note: no `tel:` link is ever opened.
 */
export function createCallButton(
  number: string,
  testMode: boolean,
  lang: Lang,
  dial: (url: string) => void = defaultDial,
): HTMLElement {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const label = tf('call.hold', { n: number }, lang);
  const note = h('p', { class: 'call-note', 'data-testid': 'call-note', role: 'status', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn-call', type: 'button', 'data-testid': 'call-button', 'aria-label': label },
    h('span', { class: 'call-fill', 'aria-hidden': 'true' }),
    icon('phone', 'icon call-icon'),
    h('span', { class: 'call-label' }, label),
  );

  const start = (): void => {
    if (timer !== undefined) return;
    btn.classList.add('holding');
    note.textContent = tf('call.holdHint', { n: number }, lang);
    timer = setTimeout(() => {
      timer = undefined;
      btn.classList.remove('holding');
      if (testMode) {
        note.textContent = tf('call.demo', { n: number }, lang);
      } else {
        note.textContent = tf('call.calling', { n: number }, lang);
        dial(`tel:${number}`);
      }
    }, HOLD_MS);
  };
  const cancel = (): void => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    btn.classList.remove('holding');
  };

  btn.addEventListener('pointerdown', start);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, cancel);
  btn.addEventListener('keydown', (e) => {
    const key = (e as KeyboardEvent).key;
    if (key === 'Enter' || key === ' ') { e.preventDefault(); start(); }
  });
  btn.addEventListener('keyup', cancel);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());

  return h('div', { class: 'call-wrap' }, btn, note);
}
