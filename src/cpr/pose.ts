import type { PoseLandmarker } from '@mediapipe/tasks-vision';
import { signalFromLandmarks, type Landmark } from './signal';

export type PoseSample = (tMs: number, y: number | null, landmarks: Landmark[] | undefined) => void;

const BASE = import.meta.env.BASE_URL;
let landmarker: Promise<PoseLandmarker> | null = null;

/** Loads the model once (bundled with the app, so it works offline); GPU first, CPU fallback. */
function loadLandmarker(): Promise<PoseLandmarker> {
  landmarker ??= (async () => {
    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
    const fileset = await FilesetResolver.forVisionTasks(`${BASE}mediapipe/wasm`);
    const make = (delegate: 'GPU' | 'CPU') => PoseLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: `${BASE}mediapipe/pose_landmarker_lite.task`, delegate },
      runningMode: 'VIDEO',
      numPoses: 1,
    });
    try { return await make('GPU'); } catch { return await make('CPU'); }
  })();
  landmarker.catch(() => { landmarker = null; });
  return landmarker;
}

export function preloadPose(): void {
  void loadLandmarker().catch(() => {});
}

type FrameVideo = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
};

/**
 * Runs pose detection on every new video frame and reports the compression signal.
 * For a camera, time is the wall clock; for a file it is the media time (so analysis is
 * correct even if frames are dropped), kept monotonic across loops.
 */
export async function startPose(
  video: HTMLVideoElement,
  onSample: PoseSample,
  opts: { manual?: (detect: (mediaTimeS: number) => void) => void } = {},
): Promise<() => void> {
  const lm = await loadLandmarker();
  const v = video as FrameVideo;
  const isFile = !v.srcObject;
  let stopped = false;
  let rafId = 0;
  let vfcId = 0;
  let lastDetect = 0;
  let lastMedia = -1;
  let loopOffset = 0;

  const process = (mediaTime: number): void => {
    if (stopped || v.readyState < 2 || v.videoWidth === 0) return;
    let t: number;
    if (isFile) {
      if (mediaTime < lastMedia - 0.05) loopOffset += lastMedia * 1000 + 40;
      if (Math.abs(mediaTime - lastMedia) < 1e-6) return; // same frame
      lastMedia = mediaTime;
      t = loopOffset + mediaTime * 1000;
    } else {
      t = performance.now();
    }
    const ts = Math.max(lastDetect + 1, performance.now());
    lastDetect = ts;
    try {
      const res = lm.detectForVideo(v, ts);
      const points = res.landmarks[0] as Landmark[] | undefined;
      onSample(t, signalFromLandmarks(points), points);
    } catch {
      onSample(t, null, undefined);
    }
  };

  if (opts.manual) {
    // The caller seeks frame by frame and asks for one detection per frame.
    opts.manual((mediaTime) => {
      if (stopped || v.videoWidth === 0) return;
      const ts = Math.max(lastDetect + 1, performance.now());
      lastDetect = ts;
      try {
        const res = lm.detectForVideo(v, ts);
        const points = res.landmarks[0] as Landmark[] | undefined;
        onSample(mediaTime * 1000, signalFromLandmarks(points), points);
      } catch {
        onSample(mediaTime * 1000, null, undefined);
      }
    });
  } else if (v.requestVideoFrameCallback) {
    const onFrame = (_now: number, meta: { mediaTime: number }): void => {
      if (stopped) return;
      process(meta.mediaTime);
      vfcId = v.requestVideoFrameCallback!(onFrame);
    };
    vfcId = v.requestVideoFrameCallback(onFrame);
  } else {
    const loop = (): void => {
      if (stopped) return;
      process(v.currentTime);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    if (vfcId) v.cancelVideoFrameCallback?.(vfcId);
  };
}
