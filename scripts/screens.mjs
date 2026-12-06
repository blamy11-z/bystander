// Captures every screen at iPhone size (390×844 @3x) into media/screens. Needs `npx vite preview` on :4173.
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'media/screens';
const lang = process.argv[3] ?? 'en';
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--mute-audio', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${resolve('e2e/fixtures/cpr.mjpeg')}`],
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  permissions: ['camera'], locale: lang === 'ru' ? 'ru-RU' : 'en-US', colorScheme: process.argv[4] === 'dark' ? 'dark' : 'light',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
});
if (lang !== 'en') await ctx.addInitScript((l) => localStorage.setItem('bystander.settings', JSON.stringify({ testMode: true, lang: l, country: 'PL' })), lang);
const page = await ctx.newPage();
const base = 'http://localhost:4173/bystander/';
const shot = async (name, hash, wait = 600, full = false) => {
  await page.goto(base + hash);
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
};
await shot('01-home', '#/');
await shot('02-emergency', '#/emergency');
await shot('03-step', '#/emergency/choking');
await page.goto(base + '#/emergency/burns'); await page.locator('.step-nav .btn-primary').click(); await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/04-timer.png` });
await shot('05-coach', '#/cpr', 9000);
await shot('06-training', '#/training', 600, true);
await shot('07-video', '#/video');
await shot('08-settings', '#/settings', 600, true);
await shot('09-install', '#/install', 600, true);
await browser.close();
console.log('screens →', out);
