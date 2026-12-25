import * as THREE from 'three';
import { CELL, thingById, type Thing } from '../builder/catalog';
import { DESK, middleOf, settle, spanOf, standsOn, type Grid, type Placed, type Standing } from '../builder/grid';
import type { Spot } from '../builder/line';
import { scene } from '../core/renderer';
import { showThing } from '../maps/desk/own';

// The thing the player is moving. It follows the finger from cell to cell and looks for level ground nearby.
export interface Held { placed: Placed; index: number; fits: boolean; exact: Spot } // `index` is its number on the desk, -1 for a new one
const group = new THREE.Group();
scene.add(group);

export const standing = ({ placed, index }: Held, grid: Grid): Standing => ({ ...placed, index, thing: thingById(placed.id) as Thing, y: standsOn(grid, placed) ?? 0 });

const cellsFor = ({ x, z }: Spot, id: string, turn: number): Pick<Placed, 'x' | 'z'> => {
  const [wide, deep] = spanOf(thingById(id) as Thing, turn);
  return { x: Math.round((x - DESK.left) / CELL - wide / 2), z: Math.round((z - DESK.back) / CELL - deep / 2) };
};

/** `grid` is the desk without the thing in the hand. */
export function moveHeld(held: Held, grid: Grid, dx = 0, dz = 0, turns = 0): void {
  held.exact.x += dx;
  held.exact.z += dz;
  const { id } = held.placed;
  const turn = (held.placed.turn + turns) % 4;
  const wanted: Placed = { id, turn, ...cellsFor(held.exact, id, turn) };
  const place = settle(grid, wanted);
  held.placed = place ?? wanted;
  held.fits = !!place;
  showThing(group, standing(held, grid));
}

/** Carries it to a place, not by a distance. */
export function carryTo(held: Held, grid: Grid, to: Spot): void {
  held.exact = { ...to };
  moveHeld(held, grid);
}

/** A new thing appears in the middle of the picture or under the finger that pulls it from the shelf. */
export function grabNew(id: string, middle: Spot, grid: Grid): Held {
  const held: Held = { placed: { id, turn: 0, ...cellsFor(middle, id, 0) }, index: -1, fits: false, exact: { ...middle } };
  moveHeld(held, grid);
  return held;
}
export function grab({ id, x, z, turn, index, thing }: Standing, grid: Grid): Held {
  const placed = { id, x, z, turn };
  const [mx, mz] = middleOf(thing, placed);
  const held: Held = { placed, index, fits: true, exact: { x: mx, z: mz } };
  moveHeld(held, grid);
  return held;
}
export const emptyHand = (): void => void group.clear();
