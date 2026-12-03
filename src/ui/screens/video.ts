import { analyzeFile } from '../../cpr/analyze';
import { RateCounter } from '../../cpr/rate';
import { scoreSession } from '../../cpr/score';
import { t, tf } from '../../i18n';
import { getSettings } from '../../settings';
import { backBar } from '../chrome';
import { createRatePanel, createStage, createSummary } from '../coachParts';
import { h } from '../dom';
import type { Screen } from '../router';

const BASE = import.meta.env.BASE_URL;

/** Checks a recorded practice video on the device: nothing is uploaded. */
export const videoScreen: Screen = () => {
  const { lang } = getSettings();
  let cancel: (() => void) | null = null;
  let objectUrl: string | null = null;
  const area = h('div', { class: 'video-area' });

  const input = h('input', { type: 'file', accept: 'video/*', class: 'visually-hidden', id: 'video-input', 'data-testid': 'video-input' }) as HTMLInputElement;

  const showError = (): void => {
    area.replaceChildren(h('p', { class: 'warn' }, t('video.failed', lang)));
  };

  const run = (sources: { src: string; type?: string }[]): void => {
    cancel?.();
    const stage = createStage(false);
    const panel = createRatePanel(lang);
    const progress = h('p', { class: 'muted', 'data-testid': 'progress', role: 'status' }, tf('video.analyzing', { p: 0 }, lang));
    const v = stage.video;
    v.autoplay = false;
    v.preload = 'auto';
    for (const s of sources) v.append(h('source', { src: s.src, ...(s.type ? { type: s.type } : {}) }));
    area.replaceChildren(stage.el, progress, panel.el);

    const counter = new RateCounter();
    let lastT = 0;
    const job = analyzeFile(v, (tMs, y, lm) => {
      lastT = tMs;
      counter.push(tMs, y);
      panel.update(counter.rate(), counter.feedback());
      stage.draw(lm, counter.feedback());
    }, (f) => { progress.textContent = tf('video.analyzing', { p: Math.round(f * 100) }, lang); });
    cancel = job.cancel;
    v.addEventListener('error', showError, { once: true });
    job.done.then(() => {
      if (cancel !== job.cancel) return;
      cancel = null;
      area.replaceChildren(
        createSummary(scoreSession(counter.times(), lastT), lang),
        h('button', { class: 'btn btn-primary btn-center', type: 'button', onclick: () => input.click() }, t('video.another', lang)),
      );
    }).catch(showError);
  };

  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    run([{ src: objectUrl }]);
    input.value = '';
  });

  const el = h('main', { class: 'screen' },
    backBar(t('video.title', lang)),
    h('p', { class: 'lead' }, t('video.intro', lang)),
    input,
    h('div', { class: 'row' },
      h('label', { class: 'btn btn-primary btn-center', for: 'video-input' }, t('video.choose', lang)),
      h('button', { class: 'btn btn-center', type: 'button', onclick: () => run([
        { src: `${BASE}samples/cpr-sample.webm`, type: 'video/webm' },
        { src: `${BASE}samples/cpr-sample.mp4`, type: 'video/mp4' },
      ]) }, t('video.sample', lang)),
    ),
    area,
    h('p', { class: 'muted small' }, t('video.credit', lang)),
  );
  return { el, dispose: () => { cancel?.(); if (objectUrl) URL.revokeObjectURL(objectUrl); } };
};
