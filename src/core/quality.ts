import { setLens } from './lens';
import { renderer, setShadows } from './renderer';

// Slow devices get a simpler picture instead of a slow game. Steps only go down, so the picture never flickers.
const SLOW_FRAME = 1 / 32;
const WINDOW = 1.5; // seconds of measuring before a decision
const STEPS: readonly { pixels: number; shadows: boolean }[] = [
  { pixels: 2, shadows: true },
  { pixels: 1.5, shadows: true },
  { pixels: 1.25, shadows: false },
  { pixels: 0.9, shadows: false },
  { pixels: 0.5, shadows: false },
];

let step = 0;
let time = -1; // the first second is spent on loading, it does not count
let frames = 0;

export function watchFrameRate(real: number): void {
  time += real;
  if (time <= 0) return;
  frames++;
  if (time < WINDOW || frames < 3) return;
  const frame = time / frames;
  time = 0;
  frames = 0;
  if (frame < SLOW_FRAME || step === STEPS.length - 1) return;
  step = frame > SLOW_FRAME * 4 ? STEPS.length - 1 : step + 1;
  const next = STEPS[step];
  if (!next) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, next.pixels));
  setShadows(next.shadows);
  setLens(next.pixels >= 1.5 ? 'full' : next.pixels > 0.5 ? 'boost' : 'off');
}
