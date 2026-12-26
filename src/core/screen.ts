import { clamp, damp } from './math';
import { isBoosting, type Racer } from './types';

// What happens on the glass between the player and the race. Pure data: `lens`, `streaks` and `ui/glass` draw it, the race never reads it.
export type Splash = 'snow' | 'oil' | 'mud' | 'ink';

export const screen = {
  rush: 0, // blur at the edges: 1 while boosted, a little of it at top speed
  grey: 0, // colours fade while the car spins
  swap: 0, // 1 at the moment of a swap, then runs out
  frost: 0, // ice at the edges after a fall into cold water
  slow: 0, // 1 while time almost stands still: the camera leans in and sounds get dull
  splashes: [] as { kind: Splash; size: number }[], // waiting to be drawn
};

const CRUISE = 0.3; // share of the blur at the usual top speed
const SWAP_TIME = 0.7;
const FROST_TIME = 2.6;
/** Moments when time almost stands still: its speed, how long it takes and the pause before the next one, in real seconds. */
const MOMENTS = {
  hit: { speed: 0.28, time: 0.42, pause: 3 }, // the player has spun somebody nearby
  shot: { speed: 0.2, time: 0.5, pause: 1.5 },
  super: { speed: 0.16, time: 0.85, pause: 1.5 },
} as const;
const STEP_IN = 0.05; // seconds until time is slow

type Kind = keyof typeof MOMENTS;
let moment: (typeof MOMENTS)[Kind] = MOMENTS.hit;
let slowFor = 0;
let wait: Record<Kind, number> = { hit: 0, shot: 0, super: 0 };

/** Something wet hits the glass; `size` 1 is a big lump. */
export function splash(kind: Splash, count: number, size: number): void {
  for (let i = 0; i < count && screen.splashes.length < 6; i++) screen.splashes.push({ kind, size: size * (0.7 + Math.random() * 0.5) });
}
export const flashSwap = (): void => void (screen.swap = 1);
export const freeze = (): void => void (screen.frost = 1);

/** Time almost stops for a moment. Not too often, or it would only annoy: every kind has its own pause. Alone against bots this is fair, the clock of the race slows down too. */
export function slowDown(kind: Kind): void {
  if (wait[kind] > 0 || (slowFor > 0 && kind !== 'super')) return;
  moment = MOMENTS[kind];
  slowFor = moment.time;
  wait[kind] = moment.pause;
}

/** Race time that passes in this frame. */
export function raceTime(dt: number, real: number): number {
  for (const kind of Object.keys(wait) as Kind[]) wait[kind] = Math.max(0, wait[kind] - real);
  slowFor = Math.max(0, slowFor - real);
  screen.slow = Math.min(clamp(slowFor / (moment.time * 0.4), 0, 1), clamp((moment.time - slowFor) / STEP_IN, 0, 1)); // the last part speeds up again
  return dt * (1 - (1 - moment.speed) * screen.slow);
}

export function updateScreen(car: Racer, dt: number): void {
  const rush = isBoosting(car) ? 1 : screen.slow > 0 ? 0.7 : car.speed > car.top * 0.96 && !car.air ? CRUISE : 0;
  screen.rush += (rush - screen.rush) * damp(rush > screen.rush ? 6 : 4, dt);
  const grey = car.stun > 0.25 ? 1 : 0;
  screen.grey += (grey - screen.grey) * damp(grey ? 9 : 5, dt);
  screen.swap = Math.max(0, screen.swap - dt / SWAP_TIME);
  screen.frost = Math.max(0, screen.frost - dt / FROST_TIME);
}

/** Everything off: before a race and after it. */
export function clearScreen(): void {
  Object.assign(screen, { rush: 0, grey: 0, swap: 0, frost: 0, slow: 0 });
  screen.splashes.length = 0;
  slowFor = 0;
  wait = { hit: 0, shot: 0, super: 0 };
}
