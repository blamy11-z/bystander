// Bystander mark: a red heart with a pulse line cut through it. Flat colours, no gradients.
export function iconSvg({ size = 512, scale = 1, bg = '#0b0b0c', radius = 0 } = {}) {
  const s = 14 * scale;
  const w = 24 * s;
  const ox = (512 - w) / 2;
  const oy = (512 - 22 * s) / 2 - 4 * s * 0.1;
  const cx = 256, cy = oy + 10.6 * s;
  const k = scale;
  const pts = [[-200, 0], [-86, 0], [-58, -34], [-30, 34], [0, -92], [32, 70], [58, 0], [200, 0]]
    .map(([x, y]) => `${cx + x * k},${cy + y * k}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${radius}" fill="${bg}"/>
  <path transform="translate(${ox} ${oy}) scale(${s})" fill="#e5484d" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.2 3 4.5 6.6 4.1c2.1-.2 4 .9 5.4 2.6 1.4-1.7 3.3-2.8 5.4-2.6 3.6.4 5.7 4.1 4.2 7.7C19.5 16.4 12 21 12 21z"/>
  <polyline points="${pts}" fill="none" stroke="${bg}" stroke-width="${20 * k}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}
