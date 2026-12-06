// Scenario pictograms in the manner of ISO 7010 safety signs: a white figure on a coloured plate.
// Drawn on a 48-unit grid. `w` = white figure (fill), `s` = white strokes, `c` = strokes in the
// plate colour, used to draw a limb over a white body.
import type { ScenarioId } from '../scenarios';

type Part = { w?: string; s?: string; c?: string; sw?: number };

const PERSON_LYING = 'M6 37.5a4.5 4.5 0 1 1 9 0a4.5 4.5 0 1 1-9 0z';

const SIGNS: Record<ScenarioId, Part[]> = {
  // Hands pressing down on the chest of a person lying on their back.
  cpr: [
    { w: PERSON_LYING },
    { s: 'M18 38h24', sw: 6 },
    { w: 'M22.5 6h7v12h5L26 28 17.5 18h5z' },
  ],
  // On their side, top leg bent; breath leaving the mouth.
  recovery: [
    { w: 'M5 31a4.5 4.5 0 1 1 9 0a4.5 4.5 0 1 1-9 0z' },
    { s: 'M16 35h15l6-7 6 9', sw: 5.5 },
    { s: 'M12 23c2-2 2-5 0-7M17 23c2-2 2-5 0-7', sw: 2.6 },
  ],
  // Both hands at the throat: the universal choking sign.
  choking: [
    { w: 'M18.5 11a5.5 5.5 0 1 1 11 0a5.5 5.5 0 1 1-11 0z' },
    { w: 'M17.5 44V29.5c0-4 2.8-6.5 6.5-6.5s6.5 2.5 6.5 6.5V44z' },
    { s: 'M11.5 40.5l2-11.5 7.5-7M36.5 40.5l-2-11.5-7.5-7', sw: 4.6 },
  ],
  // A drop of blood.
  bleeding: [
    { w: 'M24 5c7.5 9.5 13 17 13 24a13 13 0 0 1-26 0C11 22 16.5 14.5 24 5z' },
    { c: 'M18 30a6 6 0 0 0 4 6', sw: 2.6 },
  ],
  // A flame cooled by running water.
  burns: [
    { w: 'M15.5 24c-4.5-4-3.5-10 1.5-14.5.5 3.5 2.5 5.5 4.5 6 0-3.5 1.5-6.5 4.5-8.5-.5 5 4 7.5 4 12.5a7.5 7.5 0 0 1-14.5 4.5z' },
    { s: 'M8 33c3-2.5 5-2.5 8 0s5 2.5 8 0 5-2.5 8 0 5 2.5 8 0M8 40.5c3-2.5 5-2.5 8 0s5 2.5 8 0 5-2.5 8 0 5 2.5 8 0', sw: 3 },
  ],
  // Lying down, with shaking lines above.
  seizure: [
    { w: PERSON_LYING },
    { s: 'M18 38h24', sw: 6 },
    { s: 'M14 26l3-5 3 5 3-5 3 5 3-5 3 5 3-5 3 5', sw: 2.8 },
  ],
  // A face that droops on one side.
  stroke: [
    { w: 'M24 5a19 19 0 1 1 0 38a19 19 0 1 1 0-38z' },
    { c: 'M17 19.5h0M31 22.5h0', sw: 4.4 },
    { c: 'M16 31c3 .5 7 0 10.5 1.5S31 35 32.5 36', sw: 3.2 },
  ],
  // An adrenaline auto-injector.
  anaphylaxis: [
    { w: 'M30.5 6.5l11 11-4 4-11-11z' },
    { w: 'M24.7 12.3l11 11L17 42l-11-11z' },
    { c: 'M20 23l5 5', sw: 3 },
    { s: 'M8.5 39.5L4 44', sw: 3 },
  ],
  // A naloxone nasal spray: a thin nozzle, a finger flange and a plunger.
  opioid: [
    { w: 'M21 8a3 3 0 0 1 6 0v9h-6z' },
    { w: 'M11 18h26a2.25 2.25 0 0 1 0 4.5H11a2.25 2.25 0 0 1 0-4.5z' },
    { w: 'M15 24.5h18V41a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z' },
    { c: 'M20 31h8', sw: 3 },
  ],
};

const NS = 'http://www.w3.org/2000/svg';

/** The pictogram for a scenario. Colour it with `color` (figure) and `--sign` (plate). */
export function sign(id: ScenarioId, cls = 'sign'): SVGSVGElement {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  for (const p of SIGNS[id]) {
    const path = document.createElementNS(NS, 'path');
    if (p.w) {
      path.setAttribute('d', p.w);
      path.setAttribute('fill', 'currentColor');
    } else {
      path.setAttribute('d', (p.s ?? p.c) as string);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', p.s ? 'currentColor' : 'var(--sign)');
      path.setAttribute('stroke-width', String(p.sw ?? 3));
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
    }
    svg.append(path);
  }
  return svg;
}

/** Raw drawing data, for the preview script. */
export const SIGN_PARTS = SIGNS;
