# Bystander

**Hands-free first aid for the person who happens to be there.**
Bystander tells you what to do, one step at a time, by voice. It counts your chest compressions
through the phone camera, and it knows your country's emergency number. It works offline.

<p>
  <img src="media/screens/01-home.png" width="200" alt="Home screen">
  <img src="media/screens/03-step.png" width="200" alt="A guided step">
  <img src="media/screens/05-coach.png" width="200" alt="Camera CPR coach">
  <img src="media/screens/04-timer.png" width="200" alt="Burn cooling timer">
</p>

**Try it:** <https://blamy11-z.github.io/bystander/> (open on a phone) · **Demo video (2:16):** [media/demo.mp4](media/demo.mp4)

> Bystander is a learning and support tool. It does **not** replace emergency services or
> first aid training. Always call your local emergency number first.

---

## The problem

- About **350,000** people a year in the US have a cardiac arrest outside hospital. Only about
  **41 %** get CPR before the ambulance arrives, and CPR can **double or triple** their chance of
  survival ([AHA, 2025](https://newsroom.heart.org/facts/cpr-cardiopulmonary-resuscitation-and-updated-guidelines-2025)).
- In Europe the bystander CPR rate is **58 %** on average, but it ranges from **13 % to 82 %**
  between countries. **70 %** of arrests happen at home. The most common reason people give for
  not helping is **not knowing what to do** (29.9 %)
  ([ERC Guidelines 2025 — Epidemiology](https://www.resuscitationjournal.com/article/S0300-9572(25)00245-X/fulltext)).

In an emergency, people panic. Their hands are busy. They don't remember a course they took years
ago, and they may not know the number to call abroad. Bystander is built for that moment.

## What it does

| | |
|---|---|
| **Voice, hands-free** | Say what happened ("he's not breathing", "she's choking"). Each step is read aloud in a natural recorded voice that works offline, and plays even with the phone on silent (iOS 16.4+). Say "next", "repeat" or "back". |
| **Nine emergencies** | CPR, choking, severe bleeding, recovery position, stroke (FAST), anaphylaxis, seizure, burns, opioid overdose. Step text follows the ERC and IFRC 2025 guidelines and links to its source. |
| **Camera CPR coach** | On-device pose detection follows your arms, measures the compression rate live, and tells you to push faster or slower. A metronome clicks at 110/min. |
| **Practice mode** | One minute on a pillow. You get your average rate, the time spent in the 100–120 range, and your longest pause. |
| **Check a video** | Load a recording of your practice. It is analysed on the phone and never uploaded. |
| **Eight languages** | English, Spanish, French, German, Portuguese, Polish, Ukrainian and Russian, each with its own recorded voice and voice commands. The app starts in English and offers the browser's language once; a menu on the home screen switches it any time. |
| **The right number** | Ambulance numbers for 231 countries and territories, detected from the time zone and language, and changeable in Settings. |
| **Safe to explore** | **Test mode is on by default**: the call button can never dial, and a banner on every screen says so and links to the switch. Even with real calls on, you must *hold* the button for 2 seconds, so a stray tap never calls. |
| **Works offline** | It is installable as an app (PWA). The pose model and its runtime are cached on the first visit, and the recorded voice of the chosen language right after, so everything works in airplane mode. |

## How the CPR coach works

```mermaid
flowchart LR
  A[Front camera\n30 fps] --> B[MediaPipe Pose\nLandmarker lite\nGPU → CPU fallback]
  B --> C[Signal: mean height of\nvisible wrists + shoulders]
  C --> D[Time-based EMA\n+ 1.5 s detrend]
  D --> E[Schmitt trigger\n±12.5 % of 3 s range]
  E --> F[Crossing time\ninterpolated between frames]
  F --> G[Rate = 60 000 / median\nof last 5 intervals]
  G --> H[Live rate, hints,\nvoice, summary]
```

- **Why wrists + shoulders, averaged.** With straight arms, wrists and shoulders move together.
  Their difference stays almost constant, but their average moves with every compression.
- **Why interpolate.** At 30 fps one frame is 33 ms. That is enough to read 130/min as 138.
  Placing each crossing between two frames removes this error.
- **Validated against a reference.** A Creative Commons video of compressions on a manikin was
  measured without MediaPipe, by tracking the rescuer's shirt frame by frame: 97/min. The coach
  reads 97 ± 8 through a fake camera (end-to-end test), from a video file, and offline.
  A stress test of 4,200 synthetic runs (80–140/min, 15–60 fps, noisy) stays within ±6/min.

## Privacy

Nothing leaves the phone. There is no server, no account and no analytics. Camera frames are
processed in memory by an on-device model and are never stored. Videos you check are never
uploaded. Settings are kept in `localStorage`.

Voice recognition uses the browser's built-in speech service. On some browsers, such as Chrome,
that service may send audio to the browser vendor. If voice isn't available, every step also
works by tapping.

## Medical sources

- European Resuscitation Council Guidelines 2025 — Basic Life Support:
  <https://www.resuscitationjournal.com/article/S0300-9572(25)00283-7/fulltext>
- European Resuscitation Council Guidelines 2025 — First Aid:
  <https://www.resuscitationjournal.com/article/S0300-9572(25)00264-3/fulltext>
- IFRC International First Aid, Resuscitation and Education Guidelines 2025:
  <https://www.ifrc.org/document/ifrc-international-first-aid-resuscitation-and-education-guidelines-2025>

Some of the choices this leads to:

- CPR is **hands-only by default**, as ERC recommends for untrained rescuers. 30:2 breaths are an
  opt-in switch.
- Burns: cool for 20 minutes (at least 10), with a timer.
- Seizure: call if it lasts more than 5 minutes, with a timer.

## Install

1. On iPhone, open the app link in **Safari** → **Share** → **Add to Home Screen**.
2. On Android, open the link in **Chrome** → **Install app**.
3. Open it once while online. After that it works offline.

The in-app **Install on your phone** screen shows the same steps for your device.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173/bystander/
npm test             # unit tests (Vitest)
npx playwright install chromium
npm run e2e          # end-to-end tests, including a fake camera feed
npm run build        # production build in dist/
```

The project uses TypeScript (strict), Vite and vite-plugin-pwa (Workbox), with
`@mediapipe/tasks-vision` for pose detection. It uses the Web Speech API, WebAudio and the
Wake Lock API, and has no UI framework.

### Tests

- **149 unit tests** cover:
  - intent matching in eight languages;
  - translations: every step, timer and spoken line in every language, with the same numbers (5–6 cm, 100–120, 10 seconds);
  - the recorded voice: a recording for every phrase, playback, cut-off and fallback;
  - choosing the best device voice when no recording fits;
  - the rate counter (frame-rate, noise and tempo sweeps);
  - session scoring;
  - the metronome's drift;
  - the call button's hold;
  - the screen wake lock;
  - emergency numbers;
  - i18n completeness.
- **25 end-to-end tests** run on a Pixel 7 profile, plus a Chromium camera project fed with a
  real CPR video as the webcam. They cover:
  - every screen;
  - voice-less fallback;
  - the test-mode guard;
  - the language offer and switching;
  - live coaching (97 ± 8);
  - a full 60-second practice;
  - offline reload with the camera coach and the recorded voice;
  - the install manifest.

## Project layout

```
src/
  scenarios/   nine step-by-step protocols with source links; tr/ holds es, fr, de, pt, pl, uk
  voice/       recorded voice + speech fallback, recognition, intent matching
  cpr/         pose → signal → rate counter, scoring, metronome, video analysis
  emergency/   ambulance numbers for 231 regions, country detection
  ui/          screens, call button, timer, coach
e2e/           Playwright specs and the CC-licensed camera fixture
scripts/       asset copy, icons, voice recordings (make-voice.py), screenshots, demo (record-demo.mjs → make-demo.py)
```

## Third-party material

- **CPR sample video and test fixture**: "Migimigi izziv: Reši življenje z Jernejem Celcem –
  oživljanje" by Migimigi, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via
  Wikimedia Commons. It is cut, scaled and looped; see [e2e/fixtures/CREDITS.md](e2e/fixtures/CREDITS.md).
- **MediaPipe Tasks Vision** and the **Pose Landmarker lite** model: Apache License 2.0, Google.
- **Voice recordings** (`public/voice`): Microsoft Edge neural text-to-speech, voices Ava (English), Elvira
  (Spanish), Denise (French), Katja (German), Francisca (Portuguese), Zofia (Polish), Polina (Ukrainian)
  and Svetlana (Russian), generated from the app's own text by `scripts/make-voice.py`.
- **Emergency number table**: compiled from Wikipedia's "List of emergency telephone numbers"
  (CC BY-SA 4.0).

## Use of AI

This project was built with help from an AI coding assistant (Claude). It helped write code,
tests and documentation. The app's voice and the narration in the demo video are synthesized (neural text-to-speech). Every medical
step was checked by hand against the guidelines above, and every feature is covered by the
automated tests. The Spanish, French, German, Portuguese, Polish and Ukrainian texts were translated
with AI help from the checked English and Russian ones; tests make sure no step, timer or number
is lost, but they still need a review by first aid instructors who are native speakers.

## License

[MIT](LICENSE)
