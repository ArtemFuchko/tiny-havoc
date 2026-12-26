import { clamp, damp } from './math';
import { isBoosting, type Racer } from './types';

// What happens on the glass between the player and the race. Pure data: `lens`, `streaks` and `ui/glass` draw it, the race never reads it.
export type Splash = 'snow' | 'oil' | 'mud' | 'ink';

export const screen = {
  rush: 0, // blur at the edges: 1 while boosted, a little of it at top speed
  grey: 0, // colours fade while the car spins
  swap: 0, // 1 at the moment of a swap, then runs out
  frost: 0, // ice at the edges after a fall into cold water
  slow: 0, // 1 while time almost stands still: sounds get dull
  lean: 0, // ... and the camera leans in, or back when something happens behind the car
  splashes: [] as { kind: Splash; size: number }[], // waiting to be drawn
};

const CRUISE = 0.3; // share of the blur at the usual top speed
const SWAP_TIME = 0.7;
const FROST_TIME = 2.6;
/** Moments when time almost stands still: its speed at the slowest, then real seconds: until it is slow, how long it stays, until it is back, and the pause before the next one. */
const MOMENTS = {
  hit: { speed: 0.3, into: 0.24, stay: 0.05, back: 0.45, pause: 3 }, // the player has spun somebody nearby
  shot: { speed: 0.22, into: 0.3, stay: 0.1, back: 0.6, pause: 1.5 },
  mine: { speed: 0.3, into: 0.24, stay: 0.85, back: 0.75, pause: 2.5 },
  super: { speed: 0.17, into: 0.42, stay: 0.3, back: 0.85, pause: 1.5 },
} as const;

const LOOK_BACK = -1.5;

type Kind = keyof typeof MOMENTS;
let moment: (typeof MOMENTS)[Kind] = MOMENTS.hit;
let age = Infinity; // of the moment, in real seconds
let pace = 1; // how fast time runs now
let paceBefore = 1; // when the moment began: a super may come while a shot is still slow
let wait: Record<Kind, number> = { hit: 0, shot: 0, mine: 0, super: 0 };

/** Something wet hits the glass; `size` 1 is a big lump. */
export function splash(kind: Splash, count: number, size: number): void {
  for (let i = 0; i < count && screen.splashes.length < 6; i++) screen.splashes.push({ kind, size: size * (0.7 + Math.random() * 0.5) });
}
export const flashSwap = (): void => void (screen.swap = 1);
export const freeze = (): void => void (screen.frost = 1);

/** Time almost stops for a moment. Not too often, or it would only annoy: every kind has its own pause. Alone against bots this is fair, the clock of the race slows down too. */
export function slowDown(kind: Kind): void {
  if (wait[kind] > 0 || (pace < 1 && kind !== 'super')) return;
  moment = MOMENTS[kind];
  [age, paceBefore] = [0, pace];
  wait[kind] = moment.pause;
}

/** From 0 to 1 without a jerk at either end. */
const ease = (t: number): number => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const glide = (from: number, to: number, share: number): number => from + (to - from) * ease(share);

/** Race time that passes in this frame. It slows down and comes back gradually. */
export function raceTime(dt: number, real: number): number {
  for (const kind of Object.keys(wait) as Kind[]) wait[kind] = Math.max(0, wait[kind] - real);
  const { speed, into, stay, back } = moment;
  age += real;
  pace = age < into + stay ? glide(paceBefore, speed, age / into) : age < into + stay + back ? glide(speed, 1, (age - into - stay) / back) : 1;
  screen.slow = clamp((1 - pace) / (1 - speed), 0, 1);
  screen.lean = screen.slow * (moment === MOMENTS.mine ? LOOK_BACK : 1);
  return dt * pace;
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
  Object.assign(screen, { rush: 0, grey: 0, swap: 0, frost: 0, slow: 0, lean: 0 });
  screen.splashes.length = 0;
  [age, pace, paceBefore] = [Infinity, 1, 1];
  wait = { hit: 0, shot: 0, mine: 0, super: 0 };
}
