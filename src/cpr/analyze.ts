import { startPose, type PoseSample } from './pose';

const STEP_S = 0.05; // 20 samples per second of video: enough for 100–120/min

function seek(video: HTMLVideoElement, t: number): Promise<void> {
  return new Promise((resolve) => {
    const done = (): void => { video.removeEventListener('seeked', done); resolve(); };
    video.addEventListener('seeked', done);
    video.currentTime = t;
  });
}

/**
 * Analyses a recorded video frame by frame (seek → detect), so the result does not depend on
 * how fast the phone is. Returns a cancel function; resolves `done` when the end is reached.
 */
export function analyzeFile(
  video: HTMLVideoElement,
  onSample: PoseSample,
  onProgress: (fraction: number) => void,
): { done: Promise<void>; cancel: () => void } {
  let cancelled = false;
  const done = (async () => {
    if (video.readyState < 1) await new Promise((r) => video.addEventListener('loadedmetadata', r, { once: true }));
    video.pause();
    const duration = video.duration;
    const holder: { detect?: (t: number) => void } = {};
    // Same landmarker and signal path as the live camera, driven one frame at a time.
    const stop = await startPose(video, onSample, { manual: (fn) => { holder.detect = fn; } });
    try {
      for (let t = 0; t <= duration && !cancelled; t += STEP_S) {
        await seek(video, Math.min(t, duration));
        holder.detect?.(t);
        onProgress(Math.min(1, t / duration));
      }
    } finally {
      stop();
    }
  })();
  return { done, cancel: () => { cancelled = true; } };
}
