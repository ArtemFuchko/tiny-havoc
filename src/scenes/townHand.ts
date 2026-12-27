import { Box3, Vector3 } from 'three';
import { coins } from '../garage/profile';
import { FLOOR, fetchShelf, holdUp, party, visit } from '../town/town';
import { lotOf } from '../town/layout';
import { LARGEST, fits, frontOf, liftOf, nearest, rectOf, rightOf, suggest, turnsOf, type Placed } from '../town/places';
import { MOST, groundOf, landOf, moveTo, putAway, putNew, stageOf, stockOf, thingsOf } from '../town/plots';
import { thingOf, type Thing, type ThingId } from '../town/things';
import { pointed } from '../town/view';
import { clamp } from '../core/math';

// The thing the player carries over the plot. It follows the finger, but always from one place where it may stand to the next: fences go along their line, nothing stands in something else.
interface Held { wanted: Placed; placed: Placed; index: number; good: boolean } // `wanted` is under the finger, `placed` the nearest right place; `index` is its number on the plot, -1 for a new one
let held: Held | null = null;
let car = '';

export const heldThing = (): Thing | undefined => held ? thingOf(held.placed.id) : undefined;
/** Number of the thing that has left its place on the plot, -1 without one. */
export const heldIndex = (): number => held?.index ?? -1;
export const heldFits = (): boolean => !!held?.good;
export const isNew = (): boolean => (held?.index ?? 0) < 0;
/** Stars it costs to put it down here, 0 when it is owned already. */
export const costs = (): number => (held && isNew() && !stockOf(held.placed.id) ? heldThing()?.price ?? 0 : 0);

function show(): void {
  if (!held) return;
  const place = nearest(groundOf(car), held.wanted, held.index);
  held.good = !!place;
  held.placed = place ?? held.wanted;
  holdUp(held.placed, held.index, held.good);
}

/** A new thing appears in a good free place, or under the finger that pulls it from the shelf. */
export function takeNew(forCar: string, id: ThingId, at?: { x: number; z: number }): 'full' | 'here' {
  car = forCar;
  if (thingsOf(car).length >= MOST) return 'full';
  const place = suggest(groundOf(car), id);
  const wanted: Placed = { id, x: at?.x ?? place?.x ?? 0, z: at?.z ?? place?.z ?? 0, turn: 0 };
  held = { wanted, placed: wanted, index: -1, good: false };
  show();
  void fetchShelf(car, [id]).then(show); // its model may still be on the way
  return 'here';
}

export function grab(forCar: string, index: number): void {
  car = forCar;
  const placed = thingsOf(car)[index];
  if (!placed) return;
  held = { wanted: { ...placed, turn: turnsOf(placed) }, placed, index, good: true };
  visit(car, true, index);
  holdUp(placed, index, true);
}

export function moveHeld(dx: number, dz: number): void {
  if (!held) return;
  held.wanted.x = clamp(held.wanted.x + dx, LARGEST.left - 1, rightOf(landOf(car)) + 1);
  held.wanted.z = clamp(held.wanted.z + dz, LARGEST.back - 1, frontOf(landOf(car)) + 1);
  show();
}
export function carryTo(x: number, z: number): void {
  if (held) moveHeld(x - held.wanted.x, z - held.wanted.z);
}
export function turnHeld(): void {
  if (!held) return;
  held.wanted.turn = (held.wanted.turn + 1) % 4;
  show();
}

function letGo(): void {
  held = null;
  holdUp(null);
}
/** Puts it down where it is. Something that is not paid for costs stars now. */
export function putDown(): boolean {
  if (!held || !heldFits()) return false;
  const { index } = held;
  const placed = fits(groundOf(car), held.placed, index) ? held.placed : null;
  if (!placed) return false;
  if (index < 0) {
    if (costs() > coins() || !putNew(car, placed)) return false;
    letGo();
    party({ placed });
    return true;
  }
  moveTo(car, index, placed);
  letGo();
  visit(car, true);
  return true;
}
/** Nobody has to press OK: what is owned goes down by itself as soon as the player does something else. */
export function leaveHand(): void {
  if (!held) return;
  if (costs() > 0 || !putDown()) {
    letGo();
    visit(car, true);
  }
}
/** Takes it from the plot. A thing that was only tried on goes back to its shelf. */
export function takeAway(): void {
  if (!held) return;
  const { index } = held;
  letGo();
  visit(car, true);
  if (index < 0) return;
  putAway(car, index);
  visit(car, true);
}

const [box, low, high, hit] = [new Box3(), new Vector3(), new Vector3(), new Vector3()];
/** Number of the thing under a pixel, `-1` for the one in the hand, nothing for the bare ground. */
export function thingAt(forCar: string, px: number, py: number): number | undefined {
  const { ray } = pointed(px, py);
  const lot = lotOf(forCar);
  let best: number | undefined;
  let least = Infinity;
  const test = (placed: Placed, index: number): void => {
    const [l, r, b, f] = rectOf(placed);
    const up = FLOOR + liftOf(placed, stageOf(forCar));
    box.set(low.set(lot.x + l - 0.15, up, lot.z + b - 0.15), high.set(lot.x + r + 0.15, up + Math.max(0.4, thingOf(placed.id)?.high ?? 1), lot.z + f + 0.15));
    const at = ray.ray.intersectBox(box, hit);
    const far = at ? at.distanceTo(ray.ray.origin) : Infinity;
    if (far < least) [best, least] = [index, far];
  };
  thingsOf(forCar).forEach((placed, i) => i !== held?.index && test(placed, i));
  if (held) test(held.placed, -1);
  return best;
}
/** The place on a plot under a pixel. */
export function spotUnder(forCar: string, px: number, py: number): { x: number; z: number } {
  const { x, z } = pointed(px, py);
  const lot = lotOf(forCar);
  return { x: x - lot.x, z: z - lot.z };
}
