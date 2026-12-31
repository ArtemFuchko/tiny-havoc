import { keep, recall } from '../platform/keep';
import { setLens } from './lens';
import { isUnpacking } from './queue';
import { renderer, setShadows } from './renderer';

// Everybody starts with AUTO: the best picture, simpler while the game is slow, and back again later. HIGH always draws the best one.
export type Quality = 'high' | 'auto';
const STEPS: readonly { pixels: number; shadows: boolean }[] = [
  { pixels: 2, shadows: true },
  { pixels: 1.5, shadows: true },
  { pixels: 1.25, shadows: false },
  { pixels: 0.9, shadows: false },
  { pixels: 0.5, shadows: false },
];
const SLOW = 1 / 25; // seconds per frame. A phone that saves its battery draws 30 pictures a second, steadily: that is smooth
const SMOOTH = 1 / 29;
const WINDOW = 1.5; // seconds of measuring before a decision
const SETTLE = 2; // seconds that do not count after something new has appeared
const PATIENCE = 8; // seconds of a smooth game before a better picture is tried
const TRIAL = 2; // the step without shadows: if not even that is worth it, the picture is not what is slow
const WORTH = 0.85; // share of the time a frame took with the best picture
const REST = 60; // seconds with the best picture before it is looked at again, twice as long every time
const KEY = 'tiny-havoc-quality';

let mode: Quality = recall(KEY) === 'high' ? 'high' : 'auto';

let step = 0;
let time = -SETTLE;
let best = 0; // what a frame took with the best picture
let frames: number[] = [];
let smoothFor = 0;
let patience = PATIENCE;
let rest = REST;

function show(next: number): void {
  step = next;
  smoothFor = 0;
  const { pixels, shadows } = STEPS[step] as (typeof STEPS)[number];
  renderer.setPixelRatio(Math.min(devicePixelRatio, pixels));
  setShadows(shadows);
  setLens(pixels >= 1.5 ? 'full' : pixels > 0.5 ? 'boost' : 'off');
}

/** Something new is on the screen: a race begins. */
export function settle(pause = SETTLE): void {
  time = Math.min(time, -pause);
  frames = [];
}

export const quality = (): Quality => mode;

export function setQuality(next: Quality): void {
  mode = next;
  patience = PATIENCE;
  show(0);
  keep(KEY, next);
}

export function watchFrameRate(real: number): void {
  if (mode === 'high') return;
  if (isUnpacking()) return settle(); // files that arrive make every phone slow for a moment
  time += real;
  if (time <= 0) return;
  frames.push(real);
  if (time < WINDOW || frames.length < 3) return;
  // The middle frame decides. A few long ones only mean that a file has just arrived over a slow network.
  const frame = frames.sort((a, b) => a - b)[Math.floor(frames.length / 2)] as number;
  smoothFor = frame < SMOOTH ? smoothFor + time : 0;
  time = 0;
  frames = [];
  if (!step) best = frame;
  if (frame > SLOW && step >= TRIAL && frame > best * WORTH) {
    show(0);
    settle(rest);
    rest *= 2;
  } else if (frame > SLOW && step < STEPS.length - 1) {
    patience *= 2; // the better picture was too much, wait longer before the next try
    show(step + 1);
  } else if (step > 0 && smoothFor > patience) show(step - 1);
}
