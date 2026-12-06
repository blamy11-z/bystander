// Renders the PNG icons from the SVG mark (run once: node scripts/icons.mjs).
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { iconSvg } from './icon.svg.mjs';

const out = [
  ['public/icons/icon-192.png', 192, { scale: 1.25 }],
  ['public/icons/icon-512.png', 512, { scale: 1.25 }],
  ['public/icons/maskable-512.png', 512, { scale: 0.95 }],
  ['public/icons/apple-touch-icon.png', 180, { scale: 1.15 }],
];
writeFileSync('public/icons/icon.svg', iconSvg({ radius: 112, scale: 1.25 }));
const browser = await chromium.launch();
for (const [file, size, opts] of out) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>html,body{margin:0;background:#00754a}</style>${iconSvg({ size, ...opts })}`);
  await page.screenshot({ path: file, omitBackground: false });
  await page.close();
}
await browser.close();
console.log('icons written');
