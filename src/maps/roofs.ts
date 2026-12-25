import { clamp } from '../core/math';
import type { Racer } from '../core/types';

// Tunnels and pipes: the camera behind a car has to stay under their roofs.
/** Half an ellipse over a road: `half` wide to each side, `top` high in the middle, its curve begins at `spring`. */
export interface Roof { route: number; from: number; to: number; half: number; spring: number; top: number }
let roofs: Roof[] = [];
export const addRoof = (roof: Roof): void => void roofs.push(roof);
export const clearRoofs = (): void => void (roofs = []);

const BEHIND = 17; // metres between the car and the camera
const EASE = 16; // metres before and after a roof where the camera goes down and up
const ROOM = 1.6; // between the camera and the roof
const LOWEST = 5;

/** How high over the road the camera behind this car may be. */
export function headroom(car: Racer, lap: number): number {
  let best = Infinity;
  for (const { route, from, to, half, spring, top } of roofs) {
    const at = (((car.progress - BEHIND) % lap) + lap) % lap;
    const away = Math.max(from - at, at - to, 0);
    if (away >= EASE || (route && car.route !== route && away === 0)) continue;
    const side = clamp(Math.abs(car.route === route ? car.offset : 0) / half, 0, 0.97);
    const under = Math.max(LOWEST, spring + (top - spring) * Math.sqrt(1 - side ** 2) - ROOM - Math.max(0, car.slope) * BEHIND); // uphill the roof behind the car is lower
    best = Math.min(best, under + (away / EASE) * 6);
  }
  return best;
}
