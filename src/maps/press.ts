import { clamp } from '../core/math';

// The scrap press: two steel plates over the road, one on each side of the middle, come down in turns. Between them there is always room. Pure data: where they are at a moment of the race.
/** `aside` metres from the middle of the road to the middle of a plate, `half` wide to each side, `long` to the front and back, `high` where it waits, `period` seconds from blow to blow of the same plate. */
export const PRESS = { aside: 11.9, half: 6.4, long: 4.5, high: 12, period: 3.2 };
// Shares of a period: it trembles, drops, lies there and is pulled up again.
const [TREMBLES, DROPS, LIES, RISES] = [0.52, 0.66, 0.7, 0.8];

const phase = (side: number, time: number): number => (((time / PRESS.period + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
/** How high a plate is, 0 on the road to 1. */
export function plateAt(side: number, time: number): number {
  const t = phase(side, time);
  if (t < DROPS) return 1;
  if (t < LIES) return 1 - ((t - DROPS) / (LIES - DROPS)) ** 2;
  if (t < RISES) return 0;
  const up = clamp((t - RISES) / (1 - RISES), 0, 1);
  return up * up * (3 - 2 * up);
}
/** How much it warns before the blow, 0 to 1. */
export function warnAt(side: number, time: number): number {
  const t = phase(side, time);
  return t < TREMBLES || t > RISES ? 0 : Math.min(1, (t - TREMBLES) / (DROPS - TREMBLES));
}
const TALL = 2.6; // metres that a car needs
/** Would a car be pressed flat there? */
export const isLow = (side: number, time: number): boolean => plateAt(side, time) * PRESS.high < TALL;
/** Which plate is over this place across the road: 1 the right one, -1 the left one, 0 none. `room` metres more on every side. */
export const plateOver = (offset: number, room = 0): number => (Math.abs(Math.abs(offset) - PRESS.aside) < PRESS.half + room ? Math.sign(offset) : 0);
