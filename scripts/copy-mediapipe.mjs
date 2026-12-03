// Copies the MediaPipe WASM runtime next to the bundled model so pose detection works offline.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const from = 'node_modules/@mediapipe/tasks-vision/wasm';
const to = 'public/mediapipe/wasm';
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
// Only the classic (non-ES-module) build is loaded by FilesetResolver.forVisionTasks().
cpSync(from, to, { recursive: true, filter: (src) => !src.includes('module_internal') });
console.log('mediapipe wasm → ' + to);
