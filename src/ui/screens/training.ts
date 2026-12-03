import { t } from '../../i18n';
import { getSettings } from '../../settings';
import { speak } from '../../voice/speech';
import { backBar } from '../chrome';
import { createCoach, type Coach } from '../coach';
import { createSummary } from '../coachParts';
import { h } from '../dom';
import { navigate, type Screen } from '../router';
import { keepAwake } from '../wakeLock';

const PRACTICE_S = 60;

/** One-minute practice on a pillow. There is deliberately no call button here. */
export const trainingScreen: Screen = () => {
  const { lang } = getSettings();
  const release = keepAwake();
  const body = h('div', { class: 'training' });
  let coach: Coach | null = null;
  let timers: ReturnType<typeof setTimeout>[] = [];
  const clearTimers = (): void => { timers.forEach(clearTimeout); timers = []; };

  const showIntro = (): void => {
    body.replaceChildren(
      h('p', { class: 'lead' }, t('training.lead', lang)),
      h('ol', { class: 'steps' },
        h('li', {}, t('training.step1', lang)),
        h('li', {}, t('training.step2', lang)),
        h('li', {}, t('training.step3', lang)),
        h('li', {}, t('training.step4', lang)),
      ),
      h('button', { class: 'btn btn-primary btn-center btn-big', type: 'button', onclick: countdown }, t('training.start', lang)),
    );
  };

  function countdown(): void {
    clearTimers();
    const num = h('p', { class: 'countdown', 'data-testid': 'countdown', 'aria-live': 'assertive' }, '3');
    body.replaceChildren(num);
    speak('3', lang);
    for (const n of [2, 1]) timers.push(setTimeout(() => { num.textContent = String(n); speak(String(n), lang); }, (3 - n) * 1000));
    timers.push(setTimeout(practise, 3000));
  }

  function practise(): void {
    coach = createCoach(lang);
    const started = Date.now();
    const left = h('strong', { 'data-testid': 'time-left' }, `${PRACTICE_S}`);
    const bar = h('span', { class: 'time-bar' });
    body.replaceChildren(
      h('div', { class: 'time-left' }, h('span', { class: 'muted' }, t('training.left', lang)), left),
      h('span', { class: 'time-track' }, bar),
      coach.el,
      h('button', { class: 'btn btn-center', type: 'button', onclick: finish }, t('coach.finish', lang)),
    );
    const tick = (): void => {
      const elapsed = (Date.now() - started) / 1000;
      const remaining = Math.max(0, Math.ceil(PRACTICE_S - elapsed));
      left.textContent = String(remaining);
      bar.style.width = `${Math.min(100, (elapsed / PRACTICE_S) * 100)}%`;
      if (elapsed >= PRACTICE_S) finish();
      else timers.push(setTimeout(tick, 250));
    };
    tick();
  }

  function finish(): void {
    clearTimers();
    if (!coach) return;
    const score = coach.finish();
    coach = null;
    body.replaceChildren(
      createSummary(score, lang),
      h('div', { class: 'row' },
        h('button', { class: 'btn btn-primary btn-center', type: 'button', onclick: countdown }, t('training.again', lang)),
        h('button', { class: 'btn btn-center', type: 'button', onclick: () => navigate('home') }, t('training.home', lang)),
      ),
    );
  }

  showIntro();
  const el = h('main', { class: 'screen' }, backBar(t('training.title', lang)), body);
  return { el, dispose: () => { clearTimers(); coach?.dispose(); release(); } };
};
