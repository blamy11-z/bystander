# Devpost submission — Bystander

Paste-ready text for the Devpost form. Fields are in the order Devpost asks for them.
The links below are live.

- **Project name:** Bystander
- **Tagline (≤ 60 chars):** Hands-free first aid that talks you through it
- **Try it:** https://blamy11-z.github.io/bystander/ (open on a phone; Safari → Share → Add to Home Screen)
- **Code:** https://github.com/blamy11-z/bystander
- **Video:** https://youtu.be/hYUj6_6CGUw
- **Built with:** typescript, vite, mediapipe, web-speech-api, webaudio, pwa, workbox, service-worker, playwright, vitest, github-pages

---

## Inspiration

Every year about 350,000 people in the US have a cardiac arrest outside a hospital. Only about 41 %
get CPR before the ambulance arrives, even though CPR can double or triple their chance of
survival. In Europe the bystander CPR rate ranges from 13 % to 82 % between countries. The most
common reason people give for not helping is simple: they don't know what to do.

We kept picturing the moment itself. Someone falls. You kneel next to them, and your hands are busy
and shaking. You don't remember the course you took years ago, and you might not even know the
local emergency number. Every first aid app we found expects you to read and scroll, and that's
exactly when you can't. We wanted something that talks, listens, and watches your hands.

## What it does

Bystander is a free first aid coach that works offline and runs in the phone's browser. You can
also install it from Safari or Chrome.

- **Voice, hands-free.** Say what happened ("he's not breathing", "she's choking") and the right
  protocol opens. Every step is read aloud in a natural recorded voice, offline, even with the
  phone on silent. You move through the steps by saying "next",
  "repeat" or "back".
- **Eight languages.** English, Spanish, French, German, Portuguese, Polish, Ukrainian and
  Russian, each with its own recorded voice and voice commands. It starts in English and offers
  the browser's language once.
- **Nine emergencies:**
  - CPR;
  - choking;
  - severe bleeding;
  - recovery position;
  - stroke (FAST);
  - anaphylaxis;
  - seizure;
  - burns;
  - opioid overdose.

  The steps follow the ERC 2025 and IFRC 2025 guidelines and link to the source. Timers run where
  time matters: 20 minutes of cooling for a burn, 5 minutes for a seizure.
- **Camera CPR coach.** Lean the phone against something. A pose model running on the device
  follows your arms, counts every compression and shows your rate live. It says "faster" or
  "slower" out loud, and a metronome clicks at 110/min.
- **Practice mode.** One minute on a pillow. You get your average rate, your time in the
  100–120 range and your longest pause.
- **Check a video.** Load a recording of your practice and get the same analysis. The video never
  leaves your phone.
- **The right number.** Ambulance numbers for 231 countries and territories, detected
  automatically and changeable in Settings.
- **Safe to explore.** Test mode is on by default and can never dial. Even with real calls on, the
  call button needs a 2-second hold, so a stray tap in a pocket never calls emergency services.
  A banner on every screen says calls are off and links to the switch.
- **Share.** One tap sends Bystander to friends, before they ever need it.

## How we built it

- **No framework.** It is plain TypeScript (strict) with Vite and a tiny DOM helper, so the
  first load is fast on a bad connection.
- **Pose → rhythm.** MediaPipe Pose Landmarker (lite) runs in WebAssembly, using the GPU when it
  can and the CPU when it can't. The signal is not the obvious one. With straight arms, the
  wrist–shoulder *difference* barely moves, but their *average height* moves with every
  compression. The signal then goes through:
  - a time-based EMA, so it behaves the same at 15 or 60 fps;
  - a 1.5-second detrend;
  - a Schmitt trigger with an adaptive band;
  - linear interpolation of each crossing between frames.

  The rate is the median of the last five intervals.
- **Voice.** The Web Speech API handles recognition. Built-in device voices sound robotic and
  differ from phone to phone, so every phrase the app can say (559 in eight languages) is
  pre-recorded with a neural voice and trimmed. Only the chosen language is saved for offline use
  (about 2 MB), so eight languages don't make the first load heavier. Playback runs through
  WebAudio and can be cut off instantly by "next". If a recording can't play, the app falls back
  to the best installed device voice and skips joke voices like iOS "Bubbles". Intent matching is our own and
  understands word endings by prefix. A negation ("not breathing", "no respira", "atmet nicht",
  "не дихає") always routes to CPR.
  Phrases heard while the app is speaking are dropped, so it never reacts to itself.
- **Offline.** A Workbox service worker precaches everything, including the WASM runtime and the
  pose model (about 21 MB). The camera coach works in airplane mode.
- **Testing:**
  - **149 unit tests:**
    - a sweep of the rate counter over 80–140/min, 15–60 fps and added noise;
    - metronome drift;
    - intent matching in eight languages;
    - every translation keeps every step, timer, spoken line and number;
    - the call button's hold.
  - **25 Playwright end-to-end tests on a phone profile.** They include a Chromium project whose
    *webcam is a real CPR video* (CC BY 3.0). We measured that video's true rate by hand-built
    tracking, without MediaPipe: 97/min. The coach has to read 97 ± 8 live, from a file, during a
    full 60-second practice, and after an offline reload.

## Challenges we ran into

- **Frame quantization.** At 30 fps, 130/min read as 138, because each compression snapped to a
  frame boundary. Interpolating the crossing time between frames fixed it. A 4,200-run stress
  test now stays within ±6/min.
- **The "obvious" signal was wrong.** Our first design tracked wrists minus shoulders. Straight
  arms move as a unit, so that difference was almost flat. Averaging them instead gave a clean
  wave.
- **Testing a camera app headlessly.** The default headless browser has no fake capture device.
  We switched the camera tests to full Chromium, fed an MJPEG file as the webcam, and built an
  honest reference value to test against.
- **Not calling 112 by accident.** We test on real phones. Test mode is on by default, needs a
  second confirmation to turn off, and the call itself always needs a 2-second hold.

## Accomplishments that we're proud of

- A CPR rate counter that's validated against an independent measurement, not just "it looks
  right".
- The whole thing works in airplane mode, including on-device pose detection.
- Every medical step is traceable to a 2025 guideline. CPR is hands-only by default, as ERC
  recommends for untrained rescuers.
- Nothing is uploaded: no accounts, no analytics, no server at all.

## What we learned

- Emergency UX is its own discipline: big targets, one decision per screen, and speech that can be
  interrupted.
- Small signal-processing details decide whether a number on screen can be trusted.
- How the ERC and IFRC guidelines differ in wording, and why bystander CPR is now hands-only by
  default.

## What's next

- More languages: Arabic, Hindi and Turkish next, and a review of every translation by native-speaking
  first aid instructors.
- Compression depth estimation, using a known body size as the scale.
- An AED map built from open data, cached for offline use.
- A classroom mode, so a teacher can run a CPR practice for a whole class with one phone per
  pair.
- A review of the protocols by a certified first aid instructor.

---

## Arbiter Hacks V1 — how Bystander meets the judging criteria

| Criterion (weight) | Where to look |
|---|---|
| **Technical complexity (35)** | On-device pose estimation (WASM, GPU→CPU fallback) and a custom signal pipeline (EMA, detrend, adaptive Schmitt trigger, sub-frame interpolation). Real-time voice loop with self-echo suppression; offline service worker with a 21 MB model and a recorded voice. 174 automated tests, including a camera fed with real video. |
| **Originality (25)** | Most first aid apps are things to read. Bystander is something to talk to, and it watches your hands. The camera coach needs no hardware, no manikin and no account. |
| **Completeness (25)** | Nine full protocols in eight languages, practice and video analysis, ambulance numbers for 231 countries, install flow, offline mode, test mode. Deployed and usable on any phone today. |
| **Presentation (15)** | 2:26 demo video (real speech recognition, real pose detection on a CC-licensed CPR clip), README with architecture, sources and screenshots. |

## GenHacks — Healthcare & Environmental track

**Health impact.** Bystander CPR is one of the few interventions that reliably changes survival
from cardiac arrest, and lack of knowledge is the most common barrier. Bystander lowers that
barrier in three places:

- **before** the emergency, by teaching the rhythm with a one-minute practice;
- **during** it, with hands-free, guideline-based steps and live feedback;
- **for everyone**, because it is free, offline, in more than one language, and has no account.

**Responsible design:**

- medical steps cite ERC 2025 and IFRC 2025;
- a clear "not a replacement for emergency services" notice;
- the call is always one hold away;
- privacy by architecture: nothing leaves the device.

---

## Disclosures

- The app's voice, the demo narration and the bystander's lines are synthesized voices
  (Microsoft Edge neural TTS). The speech recognition in the demo is real: the bystander's lines are fed to Chrome's
  recognizer as an audio track instead of a microphone.
- The CPR footage in the demo is "Migimigi izziv: Reši življenje z Jernejem Celcem – oživljanje"
  by Migimigi, CC BY 3.0, via Wikimedia Commons. It is shown through the phone's camera, the same
  way a user's camera would feed it.
- Built with help from an AI coding assistant (Claude). Every medical step was checked by hand
  against the cited guidelines. The Spanish, French, German, Portuguese, Polish and Ukrainian texts
  were translated with AI help from the checked English and Russian ones; automated tests make sure
  no step, timer or number is lost, but they still need a review by native-speaking first aid
  instructors.
- Libraries: MediaPipe Tasks Vision (Apache 2.0), Vite, vite-plugin-pwa / Workbox, Fontsource
  (Atkinson Hyperlegible Next, Golos Text; SIL OFL), Playwright, Vitest. Emergency numbers compiled from
  Wikipedia (CC BY-SA 4.0).
