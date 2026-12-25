import type { Spot } from '../builder/line';
import { height, middle } from '../core/bird';
import { readDriver } from '../core/input';

// Drawing without a mouse: the pen drives over the desk like a car, left and right steer it, and it stops when it is back at the start.
const HOME = 45; // metres from the start that count as back
const LOOP = 420; // metres it has to drive before that
let heading = 0;
let driven = 0;
let mine: Spot[] | null = null; // the line of the pen, a finger or a mouse draws its own

/** Moves the pen by one step, true when the loop is closed. It starts with the first arrow. */
export function drivePen(line: Spot[], dt: number): boolean {
  const { steer, throttle } = readDriver();
  if (!line.length) {
    if (!steer && throttle <= 0) return false;
    [heading, driven, mine] = [0, 0, line];
    line.push({ ...middle() });
  }
  if (line !== mine) return false;
  const start = line[0] as Spot;
  const last = line.at(-1) as Spot;
  const speed = 60 + height() * 0.2;
  heading += (steer * dt * speed) / Math.max(62, height() * 0.11);
  driven += speed * dt;
  line.push({ x: last.x + Math.cos(heading) * speed * dt, z: last.z + Math.sin(heading) * speed * dt });
  return driven > LOOP && Math.hypot(last.x - start.x, last.z - start.z) < HOME;
}
