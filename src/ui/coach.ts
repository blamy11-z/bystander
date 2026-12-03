import { startMetronome } from '../cpr/metronome';
import { preloadPose, startPose } from '../cpr/pose';
import { RateCounter, type Feedback } from '../cpr/rate';
import { scoreSession, type SessionScore } from '../cpr/score';
import { t, type Key } from '../i18n';
import type { Lang } from '../settings';
import { speak } from '../voice/speech';
import { createRatePanel, createStage, createSwitch } from './coachParts';
import { h } from './dom';

const SPEAK_EVERY_MS = 4000;
const SAY: Partial<Record<Feedback, Key>> = {
  faster: 'coach.say.faster', slower: 'coach.say.slower', good: 'coach.say.good', 'no-hands': 'coach.say.noHands',
};

export type Coach = { el: HTMLElement; finish: () => SessionScore; dispose: () => void };

/**
 * The live CPR coach: front camera + pose → rate, with a 110/min metronome that always runs,
 * so it still helps when the camera is denied or unavailable.
 */
export function createCoach(lang: Lang): Coach {
  preloadPose();
  const counter = new RateCounter();
  const startedAt = performance.now();
  let disposed = false;
  let stopPose: (() => void) | null = null;
  let stream: MediaStream | null = null;
  let lastSpoken = 0;
  let lastSpokenFb: Feedback = 'none';
  let breaths = false;

  const stage = createStage(true);
  const panel = createRatePanel(lang);
  const status = h('p', { class: 'camera-status', 'data-testid': 'camera-status', role: 'status' }, t('coach.loading', lang));
  const beat = h('span', { class: 'beat-count', 'data-testid': 'beat-count' }, '0');
  const beatTotal = h('span', { class: 'beat-total', 'data-testid': 'beat-total' }, '');
  const compressions = h('span', { class: 'count-value', 'data-testid': 'count' }, '0');
  const breathNote = h('p', { class: 'breath-note', hidden: true }, t('coach.breathNow', lang));

  const metronome = startMetronome(110, { breaths });
  metronome.onBeat((n) => {
    if (n === 0) {
      breathNote.hidden = false;
      beat.textContent = '·';
      speak(t('coach.say.breaths', lang), lang);
      return;
    }
    breathNote.hidden = true;
    beat.textContent = String(n);
    beat.classList.remove('tick');
    void beat.offsetWidth;
    beat.classList.add('tick');
  });

  const setCameraState = (state: 'loading' | 'model' | 'on' | 'off' | 'failed'): void => {
    el.dataset.camera = state;
    status.hidden = state === 'on';
    status.textContent =
      state === 'loading' ? t('coach.loading', lang)
      : state === 'model' ? t('coach.loadingModel', lang)
      : state === 'failed' ? `${t('pose.failed', lang)} ${t('coach.noCamera', lang)}`
      : t('coach.noCamera', lang);
  };

  const onSample = (tMs: number, y: number | null, lm: Parameters<typeof stage.draw>[0]): void => {
    if (disposed) return;
    counter.push(tMs - startedAt, y);
    const fb = counter.feedback();
    panel.update(counter.rate(), fb);
    compressions.textContent = String(counter.count());
    stage.draw(lm, fb);
    const now = performance.now();
    const key = SAY[fb];
    if (key && now - lastSpoken >= SPEAK_EVERY_MS && (fb !== 'good' || lastSpokenFb !== 'good')) {
      lastSpoken = now;
      lastSpokenFb = fb;
      speak(t(key, lang), lang);
    }
  };

  const el = h('section', { class: 'coach' },
    h('div', { class: 'stage-wrap' }, stage.el, status),
    panel.el,
    h('div', { class: 'coach-counts' },
      h('div', { class: 'beat-box' }, h('div', { class: 'beat-line' }, beat, beatTotal), h('span', { class: 'count-label' }, t('coach.beat', lang))),
      h('div', { class: 'count-box' }, compressions, h('span', { class: 'count-label' }, t('coach.compressions', lang))),
    ),
    breathNote,
    h('div', { class: 'switches' },
      createSwitch(t('coach.breaths', lang), breaths, (v) => {
        breaths = v;
        metronome.setBreaths(v);
        beatTotal.textContent = v ? '/ 30' : '';
      }),
      createSwitch(t('coach.sound', lang), true, (v) => metronome.setSound(v)),
    ),
    h('p', { class: 'muted small' }, t('coach.depth', lang)),
    h('p', { class: 'muted small' }, t('coach.place', lang)),
  );
  setCameraState('loading');

  void (async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setCameraState('off'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false,
      });
    } catch {
      setCameraState('off');
      return;
    }
    if (disposed) { stream.getTracks().forEach((tr) => tr.stop()); return; }
    stage.video.srcObject = stream;
    await stage.video.play().catch(() => {});
    setCameraState('model');
    try {
      const stop = await startPose(stage.video, onSample);
      if (disposed) { stop(); return; }
      stopPose = stop;
      setCameraState('on');
    } catch {
      setCameraState('failed');
    }
  })();

  const release = (): void => {
    metronome.stop();
    stopPose?.();
    stream?.getTracks().forEach((tr) => tr.stop());
  };

  return {
    el,
    finish: () => {
      release();
      return scoreSession(counter.times(), performance.now() - startedAt);
    },
    dispose: () => { disposed = true; release(); },
  };
}
