# Bystander: план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Офлайн-PWA первой помощи с голосовым управлением, тренером реанимации через камеру, тестовым режимом без звонков и материалами для подачи на Arbiter и GenHacks.

**Architecture:** Vite + TypeScript без фреймворка. Сценарии — данные, движок шагов один на все. Голос: Web Speech API, при его отсутствии — кнопки.
Темп: MediaPipe PoseLandmarker → `RateCounter` (чистая функция над сериями y(t)). Офлайн: vite-plugin-pwa (Workbox precache, включая WASM и модель MediaPipe). Хостинг: GitHub Pages.

**Tech Stack:** TypeScript 5, Vite 6, vite-plugin-pwa, @mediapipe/tasks-vision, Vitest, Playwright, ffmpeg (видео), edge-tts (озвучка демо).

**Spec:** `docs/superpowers/specs/2026-12-02-bystander-design.md`

## Global Constraints
- Тестовый режим (`testMode`) по умолчанию `true`; в нём звонок невозможен, вместо него текст «Demo: no call is made» / «Демо: звонок не совершается».
- Звонок в боевом режиме: только удержание кнопки 2000 мс, потом `location.href = "tel:<номер>"`.
- Целевой темп 100–120/мин, метроном 110/мин, цикл 30 нажатий : 2 вдоха. Глубину нигде не заявлять.
- Каждый сценарий: тексты EN и RU, ссылка на источник ERC 2025 или IFRC.
- Видео с камеры не покидает устройство: нет сетевых запросов, кроме загрузки статических файлов.
- Работает без сети после первого открытия; base path `/bystander/` (GitHub Pages).
- Стиль: тёмный, высокий контраст, крупный шрифт (минимум 20px в режиме «Экстренно»), без градиентов, «стекла» и эмодзи-декора.

## Review Focus
1. Руки не в кадре или видны частично → темп не выдумывается, показывается «Руки не видно»/«Hands not visible» (тест в Task 6).
2. Нет SpeechRecognition (Firefox) или в микрофоне отказано → кнопки работают, ошибок нет (тест в Task 5).
3. Отказано в камере → тренер переходит на метроном и счёт 30:2 без камеры (тест в Task 7).
4. Страна не определилась → номер 112 с пометкой «проверьте номер», страну можно выбрать вручную (тест в Task 2).
5. Быстрое «дальше» во время озвучки → предыдущая фраза обрывается, речь не наслаивается (тест в Task 5).

---

### Task 1: Каркас проекта, настройки, главный экран
**Files:** Create `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.ts`, `src/settings.ts`, `src/ui/router.ts`, `src/ui/screens/home.ts`, `src/styles.css`, `playwright.config.ts`, `tests/settings.test.ts`, `e2e/home.spec.ts`, `.gitignore`
**Interfaces — Produces:** `getSettings(): Settings`, `setSettings(p: Partial<Settings>): void`, `type Settings = { testMode: boolean; lang: 'en'|'ru'; country: string|null }`; `navigate(screen: ScreenId, params?: Record<string,string>)`; `type ScreenId = 'home'|'emergency'|'cpr'|'training'|'settings'|'video'`.
- [ ] Тест: `getSettings().testMode === true` при пустом localStorage; `setSettings({testMode:false})` сохраняется после перечитывания.
- [ ] Запуск `npx vitest run tests/settings.test.ts` → FAIL.
- [ ] Реализация `src/settings.ts` (localStorage key `bystander.settings`), router на hash (`#/emergency/choking`), главный экран: большая кнопка «Экстренно», кнопки «Тренировка», «Видео», «Настройки», плашка «ТЕСТОВЫЙ РЕЖИМ», если он включён.
- [ ] e2e: открыть `/`, видна плашка тестового режима и 4 кнопки → PASS.
- [ ] `git init`, коммит `feat: scaffold, settings, home`.

### Task 2: Языки, номера скорой, определение страны
**Files:** Create `src/i18n/{index,en,ru}.ts`, `src/emergency/numbers.ts`, `tests/numbers.test.ts`, `tests/i18n.test.ts`
**Interfaces — Produces:** `t(key: string): string`; `detectLang(navLang: string): 'en'|'ru'`; `detectCountry(navLangs: readonly string[], timeZone: string): string|null` (ISO-2); `emergencyNumber(country: string|null): { number: string; verified: boolean }`; `COUNTRIES: {code:string; name:string; number:string}[]`.
- [ ] Тесты: `emergencyNumber('PL').number==='112'`, `'US'→'911'`, `'GB'→'999'`, `'AU'→'000'`, `'IN'→'112'`, `'JP'→'119'`, `null→{number:'112',verified:false}`; `detectCountry(['pl-PL'],'Europe/Warsaw')==='PL'`; `detectCountry(['en'],'America/New_York')==='US'`; `detectCountry(['en'],'Etc/UTC')===null`; у каждого ключа из `en` есть перевод в `ru`.
- [ ] FAIL → реализация: таблица номеров скорой (ambulance) для всех стран ООН; страна по региону локали, иначе по карте «часовой пояс → страна» → PASS.
- [ ] Экран «Настройки»: язык, страна (список), переключатель тестового режима с подтверждением при выключении. Коммит.

### Task 3: Сценарии (контент)
**Files:** Create `src/scenarios/types.ts`, `src/scenarios/{cpr,recovery,choking,bleeding,burns,seizure,stroke,anaphylaxis,opioid}.ts`, `src/scenarios/index.ts`, `tests/scenarios.test.ts`
**Interfaces — Produces:**
```ts
type L = { en: string; ru: string };
type Step = { text: L; say?: L; timer?: { seconds: number; label: L }; action?: 'call'|'cpr'|'recovery' };
type Scenario = { id: ScenarioId; title: L; keywords: { en: string[]; ru: string[] }; steps: Step[]; source: { name: string; url: string } };
type ScenarioId = 'cpr'|'recovery'|'choking'|'bleeding'|'burns'|'seizure'|'stroke'|'anaphylaxis'|'opioid';
const SCENARIOS: Record<ScenarioId, Scenario>;
```
- [ ] Тест: у каждого сценария ≥3 шагов, все `text.en`/`text.ru` непустые, `source.url` начинается с `https://`, ключевых слов ≥3 на каждый язык; в `cpr` есть шаг `action:'call'` раньше `action:'cpr'`; в `burns` есть таймер 1200 с; в `seizure` упоминается 5 минут.
- [ ] Тексты строго по ERC Guidelines 2025 (BLS, First Aid) и IFRC International First Aid Guidelines; каждую формулировку сверить с первоисточником (скачать PDF, процитировать в комментарии номер раздела). Коммит.

### Task 4: Разбор голосовых команд
**Files:** Create `src/voice/intent.ts`, `tests/intent.test.ts`
**Interfaces — Produces:** `matchScenario(text: string, lang: 'en'|'ru'): ScenarioId|null`; `matchCommand(text: string, lang): 'next'|'back'|'repeat'|'stop'|'call'|null`.
- [ ] Тесты: `"он не дышит"→'cpr'`, `"he's not breathing"→'cpr'`, `"подавился"→'choking'`, `"сильно идёт кровь"→'bleeding'`, `"обжёгся кипятком"→'burns'`, `"лицо перекосило"→'stroke'`, `"дальше"/"next"→'next'`, `"повтори"→'repeat'`, `"бла бла"→null`; при совпадении в двух сценариях `cpr` важнее остальных (порядок приоритета: cpr > choking > bleeding > anaphylaxis > opioid > stroke > seizure > burns > recovery).
- [ ] Нормализация: нижний регистр, ё→е, убрать пунктуацию, совпадение по основе слова (первые 5 букв для RU). FAIL → реализация → PASS → коммит.

### Task 5: Экран «Экстренно»: движок шагов, речь, кнопка вызова
**Files:** Create `src/voice/speech.ts`, `src/ui/screens/emergency.ts`, `src/ui/callButton.ts`, `src/ui/timer.ts`, `tests/callButton.test.ts`, `tests/speech.test.ts`, `e2e/emergency.spec.ts`
**Interfaces — Consumes:** Task 2–4. **Produces:** `speak(text: string, lang): void` (всегда сначала `speechSynthesis.cancel()`); `listen(onText: (s:string)=>void): () => void` (возвращает stop; если API нет — no-op); `createCallButton(number: string, testMode: boolean): HTMLElement`.
- [ ] Тесты (jsdom, fake timers): в testMode удержание 3 с не меняет `location.href` и показывает «Демо…»; в live-режиме отпускание на 1500 мс не звонит, удержание 2000 мс ставит `tel:112`; `listen` без `SpeechRecognition` не бросает ошибку; два `speak` подряд → `cancel` вызван 2 раза.
- [ ] UI: сверху всегда кнопка вызова; экран выбора («Что случилось?» + слушаем голос + 9 крупных кнопок) → шаги по одному, крупно, с озвучкой; «Дальше/Назад/Повторить» голосом и кнопками; таймеры с озвучкой окончания; `action:'cpr'` открывает тренер (Task 7) внутри сценария.
- [ ] e2e: пройти «Подавился» кнопками до конца; в Firefox-проекте Playwright голос недоступен, кнопки работают. Коммит.

### Task 6: Счётчик темпа и оценка
**Files:** Create `src/cpr/rate.ts`, `src/cpr/score.ts`, `tests/rate.test.ts`, `tests/score.test.ts`
**Interfaces — Produces:**
```ts
class RateCounter { push(tMs: number, y: number|null): void; rate(): number|null; count(): number; feedback(): 'faster'|'slower'|'good'|'no-hands'|'none' }
function scoreSession(compressionTimesMs: number[], durationMs: number): { avgRate: number; inRangePct: number; longestPauseMs: number; compressions: number }
```
- [ ] Тесты: синус 110/мин, 30 кадров/с, 20 с → `rate()` в 105–115 и `feedback()==='good'`; 80/мин → `'faster'`; 140/мин → `'slower'`; синус с гауссовым шумом σ=0.15 амплитуды → темп в пределах ±6 от истинного; 2 с подряд `y=null` → `'no-hands'` и `rate()===null`; паузы 30:2 (по 4 с) не дают ложного темпа; `scoreSession` для 60 нажатий за 30 с с одной паузой 4 с → `longestPauseMs≈4000`.
- [ ] Алгоритм: сглаживание EMA (α=0.35), удаление тренда скользящим средним 1.5 с, пики с гистерезисом (порог 0.25 от размаха за последние 3 с, минимальный интервал 300 мс); темп = 60000 / медиана последних 5 интервалов; подсказка только если отклонение держится > 2 с.
- [ ] FAIL → реализация → PASS → коммит.

### Task 7: Камера, MediaPipe, тренер, метроном, режим видеофайла
**Files:** Create `src/cpr/pose.ts`, `src/cpr/metronome.ts`, `src/ui/screens/cpr.ts`, `src/ui/screens/video.ts`, `public/mediapipe/` (wasm + `pose_landmarker_lite.task`), `e2e/cpr-video.spec.ts`, `e2e/fixtures/` (CC-видео + `.mjpeg` для фейковой камеры)
**Interfaces — Consumes:** `RateCounter`. **Produces:** `startPose(video: HTMLVideoElement, onSample: (tMs:number, y:number|null)=>void): Promise<() => void>` — y = среднее (запястья.y − плечи.y), null, если видимость запястий < 0.5; `startMetronome(bpm=110): { stop(): void; onBeat(cb: (n:number)=>void): void }` — WebAudio, счёт 1…30, затем «2 вдоха».
- [ ] Найти на Wikimedia Commons видео реанимации на манекене с лицензией CC BY/CC BY-SA/CC0, записать автора и лицензию в `e2e/fixtures/CREDITS.md`, вручную подсчитать нажатия на отрезке 20 с (эталонный темп).
- [ ] e2e: Chrome с `--use-fake-device-for-media-stream --use-file-for-fake-video-capture=e2e/fixtures/cpr.mjpeg` → экран тренера показывает темп в пределах ±8 от эталона через 10 с; режим видеофайла на том же ролике даёт тот же результат ±8.
- [ ] Отказ в камере (`permissions: []`) → экран показывает метроном и счёт 30:2, ошибок в консоли нет.
- [ ] UI: превью камеры с наложенным скелетом рук, большой темп, цветная полоска коридора 100–120, озвучка подсказок не чаще раза в 4 с. Коммит.

### Task 8: Режим «Тренировка»
**Files:** Create `src/ui/screens/training.ts`, `e2e/training.spec.ts`
**Interfaces — Consumes:** `startPose`, `RateCounter`, `scoreSession`, `startMetronome`.
- [ ] Инструкция «положите подушку, камеру — сбоку», отсчёт 3-2-1, 60 с, экран результата: средний темп, % в коридоре, самая длинная пауза, 1–2 совета (по правилам из `score`), кнопка «Ещё раз». Звонка в этом режиме нет вообще.
- [ ] e2e на фейковой камере: проходит 60 с (ускоренно через `page.clock`), показывает результат с avgRate в пределах ±8 от эталона. Коммит.

### Task 9: Офлайн, установка, деплой
**Files:** Modify `vite.config.ts` (vite-plugin-pwa: precache `**/*.{js,css,html,wasm,task,png,svg,webmanifest}`, `maximumFileSizeToCacheInBytes: 20_000_000`), create `public/manifest.webmanifest`, `public/icons/*`, `src/ui/screens/install.ts`, `.github/workflows/pages.yml`, `e2e/offline.spec.ts`
- [ ] e2e: открыть, дождаться активации service worker, `context.setOffline(true)`, перезагрузить → главный экран, сценарий и тренер (с фейковой камерой) работают.
- [ ] Экран «Как установить»: iPhone (Safari → Поделиться → На экран Домой, пометка про очистку кэша iOS), Android (Chrome → Установить), компьютер.
- [ ] Иконки (простой знак: сердце + звуковая волна, без градиентов), `apple-touch-icon`, `theme_color #0b0b0c`.
- [ ] Workflow GitHub Pages: сборка на push в `main`. Создать публичный репозиторий `bystander` (`gh repo create`), push, проверить, что `https://<user>.github.io/bystander/` открывается и проходит офлайн-тест на живом URL. Коммит.

### Task 10: Материалы для подачи
**Files:** Create `README.md`, `LICENSE` (MIT), `docs/devpost.md`, `media/demo.mp4`, `media/screens/*.png`, `scripts/record-demo.ts`
- [ ] README: проблема (цифры со ссылками), что делает, архитектура (схема), приватность, источники медицинских рекомендаций, «это не замена скорой», как установить, как запустить локально, использование ИИ (раскрытие), лицензии сторонних видео.
- [ ] Демо 2:30–2:50: Playwright записывает экран (мобильный вьюпорт 390×844) по сценарию: голосовой выбор «не дышит» → звонок (тестовый) → тренер на CC-видео с темпом → «Подавился» → тренировка с оценкой → офлайн → установка на iPhone. Озвучка edge-tts (EN, голос en-US-GuyNeural), субтитры вшиты, ffmpeg собирает.
- [ ] `docs/devpost.md`: тексты полей Devpost (Inspiration, What it does, How we built it, Challenges, Accomplishments, What we learned, What's next, Built with) + отдельная версия под критерии Arbiter (техника 35 / оригинальность 25 / доделанность 25 / подача 15) и GenHacks (трек Healthcare & Environmental).
- [ ] Финальная проверка по чек-листу критериев обоих хакатонов; коммит и push.
