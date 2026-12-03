import { t } from '../i18n';
import type { Lang } from '../settings';
import { h } from './dom';

function fmt(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * A countdown that starts at once and survives the tab being throttled: it measures elapsed
 * wall-clock time instead of counting ticks. `onDone` fires once, when it reaches zero.
 */
export function createTimer(seconds: number, label: string, lang: Lang, onDone: () => void): { el: HTMLElement; dispose: () => void } {
  let startedAt = Date.now();
  let fired = false;
  const time = h('span', { class: 'timer-time', 'data-testid': 'timer' }, fmt(seconds));
  const bar = h('span', { class: 'timer-bar' });
  const tick = (): void => {
    const left = seconds - (Date.now() - startedAt) / 1000;
    time.textContent = fmt(left);
    bar.style.width = `${Math.min(100, Math.max(0, (1 - left / seconds) * 100))}%`;
    el.classList.toggle('timer-done', left <= 0);
    if (left <= 0 && !fired) { fired = true; onDone(); }
  };
  const el = h('div', { class: 'timer', role: 'timer', 'aria-label': label },
    h('div', { class: 'timer-row' }, h('span', { class: 'timer-label' }, label), time),
    h('span', { class: 'timer-track' }, bar),
    h('button', { class: 'btn btn-small', type: 'button', onclick: () => { startedAt = Date.now(); fired = false; tick(); } }, t('timer.restart', lang)),
  );
  const id = setInterval(tick, 250);
  return { el, dispose: () => clearInterval(id) };
}
