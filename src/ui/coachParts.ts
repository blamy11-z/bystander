import { L_ELBOW, L_SHOULDER, L_WRIST, R_ELBOW, R_SHOULDER, R_WRIST, type Landmark } from '../cpr/signal';
import type { Feedback } from '../cpr/rate';
import type { SessionScore } from '../cpr/score';
import { t, type Key } from '../i18n';
import type { Lang } from '../settings';
import { h } from './dom';

const BAND_MIN = 60;
const BAND_MAX = 160;

/** Camera/video with the arms drawn on top. */
export function createStage(mirror: boolean): { el: HTMLElement; video: HTMLVideoElement; draw: (lm: Landmark[] | undefined, fb: Feedback) => void } {
  const video = h('video', { playsinline: true, muted: true, autoplay: true, class: 'stage-media' }) as HTMLVideoElement;
  video.muted = true;
  const canvas = h('canvas', { class: 'stage-media stage-overlay', 'aria-hidden': 'true' }) as HTMLCanvasElement;
  const el = h('div', { class: `stage${mirror ? ' mirrored' : ''}` }, video, canvas);
  const ctx = canvas.getContext('2d');

  const draw = (lm: Landmark[] | undefined, fb: Feedback): void => {
    if (!ctx) return;
    const w = video.videoWidth;
    const hgt = video.videoHeight;
    if (!w || !hgt) return;
    if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; }
    ctx.clearRect(0, 0, w, hgt);
    if (!lm) return;
    const color = fb === 'good' ? '#46a758' : fb === 'none' ? '#f4f4f5' : '#f5a524';
    const r = Math.max(3, w / 120);
    ctx.lineWidth = Math.max(3, w / 160);
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    for (const chain of [[L_SHOULDER, L_ELBOW, L_WRIST], [R_SHOULDER, R_ELBOW, R_WRIST], [L_SHOULDER, R_SHOULDER]]) {
      const pts = chain.map((i) => lm[i]).filter((p) => p && (p.visibility ?? 1) >= 0.5);
      if (pts.length < 2) continue;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x * w, p.y * hgt) : ctx.moveTo(p.x * w, p.y * hgt)));
      ctx.stroke();
    }
    for (const i of [L_WRIST, R_WRIST]) {
      const p = lm[i];
      if (!p || (p.visibility ?? 1) < 0.5) continue;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * hgt, r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  return { el, video, draw };
}

/** Big rate number with a 60–160 scale and the 100–120 target zone. */
export function createRatePanel(lang: Lang): { el: HTMLElement; update: (rate: number | null, fb: Feedback) => void } {
  const value = h('span', { class: 'rate-value empty', 'data-testid': 'rate' }, '—');
  const marker = h('span', { class: 'band-marker' });
  const hint = h('p', { class: 'rate-hint', 'data-testid': 'hint', role: 'status' }, t('coach.hint.none', lang));
  const pct = (v: number) => `${((v - BAND_MIN) / (BAND_MAX - BAND_MIN)) * 100}%`;
  const el = h('section', { class: 'rate-panel' },
    h('div', { class: 'rate-line' }, value, h('span', { class: 'rate-unit' }, t('coach.perMin', lang))),
    h('div', { class: 'band', 'aria-hidden': 'true' },
      h('span', { class: 'band-zone', style: `left:${pct(100)};width:calc(${pct(120)} - ${pct(100)})` }),
      marker,
    ),
    h('div', { class: 'band-scale', 'aria-hidden': 'true' },
      h('span', { style: `left:${pct(100)}` }, '100'), h('span', { style: `left:${pct(120)}` }, '120')),
    hint,
  );
  const HINT: Record<Feedback, Key> = {
    faster: 'coach.hint.faster', slower: 'coach.hint.slower', good: 'coach.hint.good',
    'no-hands': 'coach.hint.noHands', none: 'coach.hint.none',
  };
  const update = (rate: number | null, fb: Feedback): void => {
    value.textContent = rate === null ? '—' : String(Math.round(rate));
    value.classList.toggle('empty', rate === null);
    el.dataset.state = fb;
    if (rate === null) marker.style.opacity = '0';
    else {
      marker.style.opacity = '1';
      marker.style.left = pct(Math.min(BAND_MAX, Math.max(BAND_MIN, rate)));
    }
    hint.textContent = t(HINT[fb], lang);
  };
  return { el, update };
}

/** A labelled on/off switch (a real checkbox, so it works with screen readers and keyboards). */
export function createSwitch(label: string, checked: boolean, onChange: (v: boolean) => void): HTMLElement {
  const input = h('input', { type: 'checkbox', class: 'switch-input', role: 'switch' }) as HTMLInputElement;
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  return h('label', { class: 'switch' }, input, h('span', { class: 'switch-track', 'aria-hidden': 'true' }), h('span', {}, label));
}

function verdict(s: SessionScore): Key {
  if (s.compressions === 0) return 'summary.none';
  if (s.longestPauseMs > 10000) return 'summary.pauseLong';
  if (s.avgRate < 100) return 'summary.slow';
  if (s.avgRate > 120) return 'summary.fast';
  if (s.inRangePct < 70) return 'summary.uneven';
  return 'summary.good';
}

export function createSummary(s: SessionScore, lang: Lang): HTMLElement {
  const stat = (label: string, value: string, id: string, good: boolean) =>
    h('div', { class: `stat${good ? ' stat-good' : ''}` },
      h('span', { class: 'stat-value', 'data-testid': id }, value),
      h('span', { class: 'stat-label' }, label));
  return h('section', { class: 'summary', 'data-testid': 'summary' },
    h('h2', { class: 'big-heading' }, t('summary.title', lang)),
    h('p', { class: 'summary-verdict' }, t(verdict(s), lang)),
    h('div', { class: 'stats' },
      stat(t('summary.avgRate', lang), String(Math.round(s.avgRate)), 'avg-rate', s.avgRate >= 100 && s.avgRate <= 120),
      stat(t('summary.inRange', lang), `${s.inRangePct}%`, 'in-range', s.inRangePct >= 70),
      stat(t('summary.compressions', lang), String(s.compressions), 'compressions', s.compressions > 0),
      stat(t('summary.pause', lang), `${(s.longestPauseMs / 1000).toFixed(1)} s`, 'longest-pause', s.longestPauseMs <= 10000),
    ),
  );
}
