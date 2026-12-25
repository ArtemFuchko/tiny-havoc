import { clamp, damp } from './math';
import { isBoosting, type Racer } from './types';

// What happens on the glass between the player and the race. Pure data: `lens`, `streaks` and `ui/glass` draw it, the race never reads it.
export type Splash = 'snow' | 'oil' | 'mud' | 'ink';

export const screen = {
  rush: 0, // blur at the edges: 1 while boosted, a little of it at top speed
  grey: 0, // colours fade while the car spins
  swap: 0, // 1 at the moment of a swap, then runs out
  frost: 0, // ice at the edges after a fall into cold water
  splashes: [] as { kind: Splash; size: number }[], // waiting to be drawn
};

const CRUISE = 0.3; // share of the blur at the usual top speed
const SWAP_TIME = 0.7;
const FROST_TIME = 2.6;
const SLOW = 0.28; // speed of time after a good hit
const SLOW_TIME = 0.42; // real seconds
const SLOW_PAUSE = 3; // ... and before the next one

let slowFor = 0;
let slowWait = 0;

/** Something wet hits the glass; `size` 1 is a big lump. */
export function splash(kind: Splash, count: number, size: number): void {
  for (let i = 0; i < count && screen.splashes.length < 6; i++) screen.splashes.push({ kind, size: size * (0.7 + Math.random() * 0.5) });
}
export const flashSwap = (): void => void (screen.swap = 1);
export const freeze = (): void => void (screen.frost = 1);

/** Time almost stops for a moment. Not too often, or it would only annoy. */
export function slowDown(): void {
  if (slowWait <= 0) [slowFor, slowWait] = [SLOW_TIME, SLOW_PAUSE];
}

/** Race time that passes in this frame. */
export function raceTime(dt: number, real: number): number {
  slowWait = Math.max(0, slowWait - real);
  slowFor = Math.max(0, slowFor - real);
  const back = clamp(slowFor / (SLOW_TIME * 0.4), 0, 1); // the last part speeds up again
  return dt * (1 - (1 - SLOW) * back);
}

export function updateScreen(car: Racer, dt: number): void {
  const rush = isBoosting(car) ? 1 : car.speed > car.top * 0.96 && !car.air ? CRUISE : 0;
  screen.rush += (rush - screen.rush) * damp(rush > screen.rush ? 6 : 4, dt);
  const grey = car.stun > 0.25 ? 1 : 0;
  screen.grey += (grey - screen.grey) * damp(grey ? 9 : 5, dt);
  screen.swap = Math.max(0, screen.swap - dt / SWAP_TIME);
  screen.frost = Math.max(0, screen.frost - dt / FROST_TIME);
}

/** Everything off: before a race and after it. */
export function clearScreen(): void {
  Object.assign(screen, { rush: 0, grey: 0, swap: 0, frost: 0 });
  screen.splashes.length = 0;
  slowFor = slowWait = 0;
}
