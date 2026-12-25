import { setLens } from './lens';
import { renderer, setShadows } from './renderer';

// HIGH always draws the best picture, everybody starts with it. AUTO makes it simpler while the game is slow and brings it back later.
export type Quality = 'high' | 'auto';
const STEPS: readonly { pixels: number; shadows: boolean }[] = [
  { pixels: 2, shadows: true },
  { pixels: 1.5, shadows: true },
  { pixels: 1.25, shadows: false },
  { pixels: 0.9, shadows: false },
  { pixels: 0.5, shadows: false },
];
const SLOW = 1 / 32; // seconds per frame
const SMOOTH = 1 / 48;
const WINDOW = 1.5; // seconds of measuring before a decision
const PATIENCE = 8; // seconds of a smooth game before a better picture is tried
const KEY = 'tiny-havoc-quality';

let mode: Quality = 'high';
try {
  if (localStorage.getItem(KEY) === 'auto') mode = 'auto';
} catch {
  // Storage is blocked, start with HIGH.
}

let step = 0;
let time = -1; // the first second is spent on loading, it does not count
let frames: number[] = [];
let smoothFor = 0;
let patience = PATIENCE;

function show(next: number): void {
  step = next;
  smoothFor = 0;
  const { pixels, shadows } = STEPS[step] as (typeof STEPS)[number];
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixels));
  setShadows(shadows);
  setLens(pixels >= 1.5 ? 'full' : pixels > 0.5 ? 'boost' : 'off');
}

export const quality = (): Quality => mode;

export function setQuality(next: Quality): void {
  mode = next;
  patience = PATIENCE;
  show(0);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Not remembered, that is fine.
  }
}

export function watchFrameRate(real: number): void {
  if (mode === 'high') return;
  time += real;
  if (time <= 0) return;
  frames.push(real);
  if (time < WINDOW || frames.length < 3) return;
  // The middle frame decides. A few long ones only mean that a file has just arrived over a slow network.
  const frame = frames.sort((a, b) => a - b)[Math.floor(frames.length / 2)] as number;
  smoothFor = frame < SMOOTH ? smoothFor + time : 0;
  time = 0;
  frames = [];
  if (frame > SLOW && step < STEPS.length - 1) {
    patience *= 2; // the better picture was too much, wait longer before the next try
    show(frame > SLOW * 4 ? STEPS.length - 1 : step + 1);
  } else if (step > 0 && smoothFor > patience) show(step - 1);
}
