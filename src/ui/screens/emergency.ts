import { currentNumber } from '../../emergency/current';
import { t, tf } from '../../i18n';
import { SCENARIOS, SCENARIO_IDS, type Scenario, type ScenarioId } from '../../scenarios';
import { getSettings, type Lang } from '../../settings';
import { matchCommand, matchScenario } from '../../voice/intent';
import { canListen, listen, speak, stopSpeaking } from '../../voice/speech';
import { createCallButton } from '../callButton';
import { backBar, testModeBanner } from '../chrome';
import { h } from '../dom';
import { icon } from '../icons';
import { navigate, type Screen } from '../router';
import { createTimer } from '../timer';

type WakeLock = { release(): Promise<void> };

/** Keeps the screen on while someone is following the steps; silently skipped where unsupported. */
function keepAwake(): () => void {
  let lock: WakeLock | null = null;
  let released = false;
  const nav = navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<WakeLock> } };
  nav.wakeLock?.request('screen').then((l) => { if (released) void l.release(); else lock = l; }).catch(() => {});
  return () => { released = true; void lock?.release().catch(() => {}); };
}

function isScenarioId(v: string | undefined): v is ScenarioId {
  return v !== undefined && (SCENARIO_IDS as readonly string[]).includes(v);
}

function choiceView(lang: Lang): HTMLElement {
  return h('section', { class: 'choice' },
    h('h2', { class: 'big-heading' }, t('emergency.what', lang)),
    h('div', { class: 'scenario-grid' },
      ...SCENARIO_IDS.map((id) => h('button', {
        class: `btn scenario-btn${id === 'cpr' ? ' scenario-critical' : ''}`, type: 'button', 'data-testid': 'scenario-button',
        onclick: () => navigate('emergency', id),
      }, SCENARIOS[id].title[lang])),
    ),
  );
}

function scenarioView(s: Scenario, lang: Lang, pulseCall: () => void): { el: HTMLElement; command: (c: string) => void; dispose: () => void } {
  let index = 0;
  let disposeTimer: (() => void) | undefined;
  const body = h('div', { class: 'step-area' });

  const say = (text: string): void => speak(text, lang);

  const showStep = (): void => {
    disposeTimer?.();
    disposeTimer = undefined;
    const step = s.steps[index];
    const last = index === s.steps.length - 1;
    const timer = step.timer
      ? createTimer(step.timer.seconds, step.timer.label[lang], lang, () => say(step.timer?.done?.[lang] ?? t('timer.done', lang)))
      : undefined;
    disposeTimer = timer?.dispose;

    const actionBtn =
      step.action === 'cpr' ? h('button', { class: 'btn btn-action', type: 'button', onclick: () => navigate('cpr') }, t('emergency.openCoach', lang))
      : step.action === 'recovery' && s.id !== 'recovery'
        ? h('button', { class: 'btn btn-action', type: 'button', onclick: () => navigate('emergency', 'recovery') }, t('emergency.openRecovery', lang))
        : null;
    if (step.action === 'call') pulseCall();

    body.replaceChildren(...[
      h('div', { class: 'step-head' },
        h('p', { class: 'step-counter', 'data-testid': 'step-counter' }, tf('emergency.step', { n: index + 1, total: s.steps.length }, lang)),
        h('span', { class: 'dots', 'aria-hidden': 'true' }, ...s.steps.map((_, i) => h('span', { class: `dot${i < index ? ' done' : i === index ? ' now' : ''}` }))),
      ),
      h('p', { class: 'step-text', 'data-testid': 'step-text', 'aria-live': 'assertive' }, step.text[lang]),
      timer?.el,
      actionBtn,
      h('div', { class: 'step-nav' },
        h('button', { class: 'btn', type: 'button', disabled: index === 0, onclick: () => go(-1) }, t('emergency.prev', lang)),
        h('button', { class: 'btn', type: 'button', onclick: () => say((step.say ?? step.text)[lang]) }, t('emergency.repeat', lang)),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => go(1) }, last ? t('emergency.done', lang) : t('emergency.next', lang)),
      ),
    ].filter((n): n is HTMLElement => !!n));
    say((step.say ?? step.text)[lang]);
  };

  const showFinished = (): void => {
    disposeTimer?.();
    disposeTimer = undefined;
    body.replaceChildren(
      h('p', { class: 'step-text', 'data-testid': 'finished' }, t('emergency.finished', lang)),
      h('div', { class: 'step-nav' },
        h('button', { class: 'btn', type: 'button', onclick: () => { index = s.steps.length - 1; showStep(); } }, t('emergency.prev', lang)),
        h('button', { class: 'btn btn-primary', type: 'button', onclick: () => navigate('emergency') }, t('emergency.other', lang)),
      ),
    );
    say(t('emergency.finished', lang));
  };

  function go(delta: number): void {
    const next = index + delta;
    if (next < 0) return;
    if (next >= s.steps.length) { showFinished(); return; }
    index = next;
    showStep();
  }

  const command = (c: string): void => {
    if (c === 'next') go(1);
    else if (c === 'back') go(-1);
    else if (c === 'repeat') { const st = s.steps[index]; say((st.say ?? st.text)[lang]); }
  };

  const el = h('section', { class: 'scenario' },
    h('h2', { class: 'big-heading' }, s.title[lang]),
    body,
    canListen() ? h('p', { class: 'muted voice-hint' }, icon('mic'), t('emergency.voiceHint', lang)) : null,
    h('p', { class: 'source' }, `${t('emergency.source', lang)}: `,
      h('a', { href: s.source.url, target: '_blank', rel: 'noopener' }, s.source.name)),
  );
  showStep();
  return { el, command, dispose: () => disposeTimer?.() };
}

export const emergencyScreen: Screen = (params) => {
  const { lang, testMode } = getSettings();
  const num = currentNumber();
  const call = createCallButton(num.number, testMode, lang);
  const pulseCall = (): void => {
    const btn = call.querySelector('.btn-call');
    btn?.classList.remove('pulse');
    void (btn as HTMLElement | null)?.offsetWidth;
    btn?.classList.add('pulse');
  };

  const id = params[0];
  const scenario = isScenarioId(id) ? SCENARIOS[id] : null;
  const view = scenario ? scenarioView(scenario, lang, pulseCall) : null;

  const statusText = h('span', { 'data-testid': 'voice-status' }, canListen() ? t('emergency.listening', lang) : t('emergency.noVoice', lang));
  const status = h('p', { class: `voice-status${canListen() ? ' live' : ''}`, role: 'status' }, icon(canListen() ? 'mic' : 'micOff'), statusText);

  const stopListening = listen((text) => {
    const cmd = matchCommand(text, lang);
    if (cmd === 'call') { pulseCall(); speak(t('call.sayHold', lang), lang); return; }
    if (cmd === 'stop') { stopSpeaking(); return; }
    if (cmd && view) { view.command(cmd); return; }
    const match = matchScenario(text, lang);
    if (match && match !== scenario?.id) navigate('emergency', match);
  }, lang, () => {
    statusText.textContent = t('emergency.noVoice', lang);
    status.classList.remove('live');
    status.querySelector('svg')?.replaceWith(icon('micOff'));
  });

  const release = keepAwake();
  const el = h('main', { class: 'screen screen-emergency' },
    testModeBanner(),
    backBar(t('home.emergency', lang)),
    call,
    scenario ? null : status,
    view ? view.el : choiceView(lang),
  );

  return {
    el,
    dispose: () => {
      stopListening();
      stopSpeaking();
      view?.dispose();
      release();
    },
  };
};
