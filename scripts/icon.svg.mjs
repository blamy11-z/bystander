// Bystander mark: the first-aid sign — a white cross on a safety-green plate. Flat colours, no gradients.
export function iconSvg({ size = 512, scale = 1, bg = '#00754a', radius = 0 } = {}) {
  // The cross on a 48-unit grid, centred and scaled.
  const s = (512 / 48) * 0.62 * scale;
  const o = 256 - 24 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${radius}" fill="${bg}"/>
  <path transform="translate(${o} ${o}) scale(${s})" fill="#fff" d="M17 4h14v13h13v14H31v13H17V31H4V17h13z"/>
</svg>`;
}
