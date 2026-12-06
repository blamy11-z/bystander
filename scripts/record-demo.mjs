// Records the demo: drives the real app in Google Chrome at iPhone size and logs a timeline.
// Needs `npx vite preview --port 4173` and `pip install edge-tts`. Output: .superpowers/demo/
// Then `python scripts/make-demo.py` turns the timeline into media/demo.mp4.
//
// Nothing is faked inside the app:
// - Voice input is real Chrome speech recognition. The bystander's lines are synthesized and
//   fed to it as an audio track, instead of the room microphone.
// - The camera is Chrome's fake capture device, playing a CC BY 3.0 CPR video.
// - The app's own speech calls are dubbed with a neural voice. Each clip lasts exactly as long
//   as the app waits for it.
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const OUT = resolve('.superpowers/demo');
const TTS = resolve(OUT, 'tts');
const FRAMES = resolve(OUT, 'frames');
mkdirSync(TTS, { recursive: true });
mkdirSync(FRAMES, { recursive: true });

const VOICE = { narr: 'en-US-AndrewNeural', user: 'en-US-BrianNeural', app: 'en-US-AvaNeural' };
const RATE = { narr: '+4%', user: '+8%', app: '+0%' };

const run = promisify(execFile);
const cache = new Map();
/** Synthesizes once per (voice, text); returns the file and its duration in ms. */
async function tts(kind, text) {
  const id = createHash('sha1').update(kind + text).digest('hex').slice(0, 12);
  if (cache.has(id)) return cache.get(id);
  const file = resolve(TTS, `${kind}-${id}.mp3`);
  if (!existsSync(file)) {
    await run('python', ['-m', 'edge_tts', '--voice', VOICE[kind], `--rate=${RATE[kind]}`, '--text', text, '--write-media', file]);
  }
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const r = { file, ms: Math.round(parseFloat(stdout) * 1000) };
  cache.set(id, r);
  return r;
}

// Every narration and bystander line, synthesized before recording starts.
const L = {
  intro1: 'Someone collapses in front of you. They are not breathing.',
  intro2: 'Most people want to help. But in that moment, they freeze.',
  intro3: 'Bystander is a first aid coach that talks you through it.',
  voice1: 'Tap Emergency, and just say what happened.',
  voice2: 'Every step is read out loud, so your hands stay free. The words come from the 2025 European Resuscitation Council guidelines.',
  call1: 'Calling takes a two-second hold, so a stray tap never dials.',
  call2: 'And while you practise, test mode keeps real calls switched off.',
  coach1: 'Then, the coach. It watches your arms through the camera, with a pose model that runs on the phone. Nothing is uploaded.',
  coach2: 'It counts every compression and shows your rate. Too slow, and it tells you: push faster.',
  coach3: 'The metronome clicks at a hundred and ten.',
  sc1: 'Nine emergencies are covered: choking, bleeding, stroke, seizures, overdose and more.',
  sc2: 'Where time matters, there is a timer, like twenty minutes of cooling for a burn.',
  pr1: 'And you can learn the rhythm before you ever need it. One minute, on a pillow.',
  pr2: 'Then you see your average rate, your time in the right range, and your longest pause.',
  lang1: 'It speaks eight languages, each with its own recorded voice.',
  dark: 'At night, it follows your phone into dark mode.',
  any1: 'It knows the ambulance number in two hundred and thirty one countries.',
  any2: 'It installs from Safari or Chrome. Everything, even the pose model, is stored on the phone, so it works in airplane mode.',
  outro: 'Bystander. Learn it today, so when it matters, you already know what to do.',
};
const U = { notBreathing: 'He is not breathing!', next: 'Next.' };
await Promise.all([...Object.values(L).map((x) => tts('narr', x)), ...Object.values(U).map((x) => tts('user', x))]);

const events = [];
const log = (e) => events.push({ t: Date.now(), ...e });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-video-capture=${resolve('e2e/fixtures/cpr.mjpeg')}`,
  ],
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  permissions: ['camera', 'microphone'], locale: 'en-US', timezoneId: 'Europe/Warsaw',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
});

// The app's voice: a stand-in speechSynthesis that waits as long as the dubbed clip lasts.
await ctx.exposeFunction('__tts', async (text) => { const t = Date.now(); const { file, ms } = await tts('app', text); events.push({ t, type: 'app', text, file, ms }); return ms; });
await ctx.exposeFunction('__appCancel', () => log({ type: 'appCancel' }));
await ctx.exposeFunction('__tick', (t, accent) => events.push({ t, type: 'tick', accent }));
await ctx.exposeFunction('__touch', (t, kind, x, y) => events.push({ t, type: kind, x, y }));
await ctx.route('**/__demo/*', (route) => route.fulfill({ body: readFileSync(resolve(TTS, route.request().url().split('/').pop())), contentType: 'audio/mpeg' }));
await ctx.addInitScript(() => {
  let speaking = false;
  let timer = 0;
  const synth = window.speechSynthesis;
  Object.defineProperty(synth, 'speaking', { get: () => speaking });
  synth.cancel = () => { if (speaking) { clearTimeout(timer); speaking = false; window.__appCancel(); } };
  synth.speak = (u) => {
    speaking = true;
    window.__tts(u.text).then((ms) => { timer = setTimeout(() => { speaking = false; u.onend?.(new Event('end')); }, ms); });
  };
  // Microphone: recognition listens to a WebAudio track that the demo plays lines into.
  let ac;
  let dest;
  const ensure = () => { ac ??= new AudioContext(); dest ??= ac.createMediaStreamDestination(); return dest; };
  const R = window.webkitSpeechRecognition;
  const start = R.prototype.start;
  R.prototype.start = function () { return start.call(this, ensure().stream.getAudioTracks()[0]); };
  window.__say = async (url) => {
    const d = ensure();
    const buf = await ac.decodeAudioData(await (await fetch(url)).arrayBuffer());
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(d);
    src.start();
  };
  // The app plays its recorded phrases through WebAudio. Refuse them here, so it falls back to
  // speechSynthesis above, which the demo dubs with the same neural voice (en-US-AvaNeural).
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (/\/voice\/[0-9a-f]{8}\.mp3$/.test(url)) return Promise.reject(new TypeError('demo: dubbed instead'));
    return realFetch(input, init);
  };
  // Touches, drawn as circles in the video.
  addEventListener('pointerdown', (e) => window.__touch(Date.now(), 'down', e.clientX, e.clientY), true);
  addEventListener('pointerup', (e) => window.__touch(Date.now(), 'up', e.clientX, e.clientY), true);
  // Metronome ticks, so the soundtrack can replay them in sync.
  const oscStart = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (when = 0) {
    const late = Math.max(0, when - this.context.currentTime) * 1000;
    window.__tick(Date.now() + late, this.frequency.value > 1000);
    return oscStart.call(this, when);
  };
});

const page = await ctx.newPage();
const base = 'http://localhost:4173/bystander/';
await page.goto(base);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => {});
await page.reload();
await page.waitForTimeout(800);

// Screen recording: CDP screencast at device pixels; each frame carries its wall-clock time.
const cdp = await ctx.newCDPSession(page);
const frames = [];
let n = 0;
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  const file = resolve(FRAMES, `f${String(n++).padStart(5, '0')}.jpg`);
  writeFileSync(file, Buffer.from(data, 'base64'));
  frames.push({ t: Math.round(metadata.timestamp * 1000), file });
  await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 });
await sleep(500);
// Keep frames flowing while the screen is still (the screencast only sends changes).
await page.addStyleTag({ content: 'body::after{content:"";position:fixed;right:0;bottom:0;width:1px;height:1px;background:#0b0b0c;animation:demo-tick 0.1s steps(2) infinite}@keyframes demo-tick{50%{background:#0b0b0d}}' });

// ——— helpers ———
const section = (id) => log({ type: 'section', id });
/** Starts a narration line; await the result to wait until it ends. */
async function narrate(text) {
  const { file, ms } = await tts('narr', text);
  log({ type: 'narr', text, file, ms });
  return sleep(ms);
}
async function userSays(text) {
  const { file, ms } = await tts('user', text);
  await page.waitForFunction(() => !window.speechSynthesis.speaking, null, { timeout: 20000 });
  log({ type: 'user', text, file, ms });
  await page.evaluate((u) => window.__say(u), `${base}__demo/${file.split(/[\\/]/).pop()}`);
  await sleep(ms);
}
const appQuiet = () => page.waitForFunction(() => !window.speechSynthesis.speaking, null, { timeout: 20000 });
const tap = async (locator, pause = 350) => { await locator.click(); await sleep(pause); };
const gap = (ms) => sleep(ms);
/** Marks a close-up for the video: make-demo.py zooms the phone screen onto this element. */
async function zoom(locator, z, ms) {
  const b = await locator.boundingBox().catch(() => null);
  if (b) log({ type: 'zoom', x: b.x + b.width / 2, y: b.y + b.height / 2, z, ms });
}

// ——— 0. Intro ———
section('intro');
await gap(700);
await narrate(L.intro1);
await gap(250);
await narrate(L.intro2);
await gap(250);
await narrate(L.intro3);
await gap(200);

// ——— 1. Voice ———
section('voice');
await tap(page.getByRole('button', { name: /emergency/i }), 300);
await zoom(page.getByTestId('voice-status'), 1.7, 3200);
await narrate(L.voice1);
await gap(200);
await userSays(U.notBreathing);
await page.getByTestId('step-text').waitFor({ timeout: 15000 });
await appQuiet();
await gap(300);
await userSays(U.next);
await page.waitForFunction(() => document.querySelector('[data-testid=step-counter]')?.textContent?.startsWith('Step 2'), null, { timeout: 15000 });
await appQuiet();
await gap(250);
await narrate(L.voice2);
await gap(150);
await userSays(U.next);
await page.waitForFunction(() => document.querySelector('[data-testid=step-counter]')?.textContent?.startsWith('Step 3'), null, { timeout: 15000 });
await appQuiet();
await gap(200);

// ——— 2. Calling ———
section('call');
const call = page.getByTestId('call-button');
const box = await call.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
const hold = narrate(L.call1);
await gap(900);
await page.mouse.down();
await sleep(2300);
await page.mouse.up();
await gap(150);
await zoom(page.getByTestId('call-note'), 1.9, 4200);
await hold;
await gap(200);
await narrate(L.call2);
await gap(200);

// ——— 3. CPR coach ———
section('coach');
const next = page.locator('.step-nav .btn-primary');
for (let i = 0; i < 4; i++) await tap(next, 380);
await appQuiet();
await tap(page.getByRole('button', { name: /open the cpr coach/i }), 100);
await narrate(L.coach1);
await page.waitForFunction(() => /\d/.test(document.querySelector('[data-testid=rate]')?.textContent ?? ''), null, { timeout: 30000 });
await gap(600);
await zoom(page.getByTestId('rate'), 1.45, 5200);
await narrate(L.coach2);
await gap(1600);
await narrate(L.coach3);
await gap(1800);

// ——— 4. Other emergencies ———
section('scenarios');
await page.goto(base + '#/emergency');
await gap(300);
await narrate(L.sc1);
await tap(page.getByRole('button', { name: /^burn$/i }), 1000);
await tap(next, 300);
await appQuiet();
await zoom(page.getByTestId('timer'), 1.6, 4000);
await narrate(L.sc2);
await gap(600);

// ——— 5. Practice ———
section('practice');
await page.goto(base);
await gap(300);
await tap(page.getByRole('button', { name: /practice cpr/i }), 200);
await narrate(L.pr1);
await tap(page.getByRole('button', { name: /^start$/i }), 0);
await page.getByTestId('time-left').waitFor({ timeout: 15000 });
await gap(6000);
log({ type: 'cutStart' });
await page.getByTestId('summary').waitFor({ timeout: 90000 });
await gap(300);
log({ type: 'cutEnd' });
await zoom(page.getByTestId('summary'), 1.3, 4500);
await narrate(L.pr2);
await gap(1000);

// ——— 6. Anywhere ———
section('anywhere');
await page.goto(base);
await gap(300);
const langs = narrate(L.lang1);
const pick = page.getByTestId('lang-select');
await zoom(page.locator('.lang-pill'), 2.2, 1800);
for (const l of ['es', 'de', 'uk']) { await gap(900); await pick.selectOption(l); }
await langs;
await gap(500);
await pick.selectOption('en');
await gap(300);
const night = narrate(L.dark);
await gap(700);
await page.emulateMedia({ colorScheme: 'dark' });
await night;
await gap(900);
await page.emulateMedia({ colorScheme: 'light' });
await page.goto(base + '#/settings');
await gap(300);
const num = narrate(L.any1);
await gap(1200);
await page.getByLabel('Country').selectOption('GB');
await gap(200);
await zoom(page.getByTestId('emergency-number').locator('..'), 1.4, 2600);
await num;
await gap(900);
await page.getByLabel('Country').selectOption('');
await ctx.setOffline(true);
await page.goto(base + '#/install');
await page.reload();
await gap(200);
await narrate(L.any2);
await gap(300);
await page.goto(base);
await gap(300);

// ——— 7. Outro ———
section('outro');
await narrate(L.outro);
await gap(1800);
log({ type: 'end' });

await cdp.send('Page.stopScreencast');
await sleep(300);
await browser.close();
writeFileSync(resolve(OUT, 'timeline.json'), JSON.stringify({ frames, events }, null, 1));
console.log(`frames ${frames.length}, events ${events.length}, ${(events.at(-1).t - frames[0].t) / 1000}s`);
