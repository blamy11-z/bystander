// Hand-drawn 24px line icons (1.8px stroke, round joins). Inline SVG: no icon font, works offline.
const PATHS = {
  phone: 'M5 4h3.2l1.6 4-2 1.3a10.5 10.5 0 0 0 6.9 6.9l1.3-2 4 1.6V19a1.6 1.6 0 0 1-1.7 1.6C10.2 20 4 13.8 3.4 5.7A1.6 1.6 0 0 1 5 4z',
  back: 'M15 5l-7 7 7 7',
  chevron: 'M9 5l7 7-7 7',
  pulse: 'M3 12h4l2.2-5 3.6 10 2.4-6.2L17 12h4',
  play: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM10 9v6l5-3z',
  download: 'M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14',
  sliders: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 5v4M9 15v4',
  mic: 'M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5V20',
  micOff: 'M4 4l16 16M9 9v3a3 3 0 0 0 5 2.2M15 11V7a3 3 0 0 0-5.7-1.3M6 11.5a6 6 0 0 0 9.5 4.9M18 11.5a6 6 0 0 1-.4 2.1M12 17.5V20',
} as const;

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, cls = 'icon'): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}

/** The brand mark (same drawing as the app icon). */
export function brandMark(cls = 'brand-mark'): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  const heart = document.createElementNS(ns, 'path');
  heart.setAttribute('fill', 'var(--red)');
  heart.setAttribute('d', 'M12 21s-7.5-4.6-9.6-9.2C.9 8.2 3 4.5 6.6 4.1c2.1-.2 4 .9 5.4 2.6 1.4-1.7 3.3-2.8 5.4-2.6 3.6.4 5.7 4.1 4.2 7.7C19.5 16.4 12 21 12 21z');
  const line = document.createElementNS(ns, 'polyline');
  line.setAttribute('points', '1.5,11 7,11 8.4,9.4 9.8,12.6 11.6,6.6 13.4,14.4 14.8,11 22.5,11');
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', 'var(--bg)');
  line.setAttribute('stroke-width', '1.4');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-linejoin', 'round');
  svg.append(heart, line);
  return svg;
}
