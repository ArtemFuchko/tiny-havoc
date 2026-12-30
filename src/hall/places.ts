import type { Vector3Tuple } from 'three';

// Where everything stands in a hall, in metres from its middle: +x towards the player, z to his left. It is the same in every world and never changes, so a player remembers whose place is where.
export interface Spot { x: number; y: number; z: number; turn: number } // `turn` in degrees, 0 looks at the player
export const PLINTH = 0.82; // its height
export const LONG = 5.9; // of a plinth, its front looks along +x
/** Three rows, the low cars in front; every nose looks towards the middle and nobody hides anybody. */
export const SPOTS: Readonly<Record<string, Spot>> = {
  Pirate: { x: -5.9, y: 1.5, z: 0, turn: 38 },
  Military: { x: -5.6, y: 1.5, z: -9.1, turn: -36 },
  Rebel: { x: -5.6, y: 1.5, z: 9.1, turn: 36 },
  Cute: { x: -1.4, y: 0.9, z: -4.2, turn: -33 },
  Tank: { x: -1.4, y: 0.9, z: 4.2, turn: 33 },
  Drifter: { x: 3.4, y: 0, z: 0, turn: 33 },
  Speedster: { x: 3.1, y: 0, z: -6.5, turn: -26 },
  Nightrider: { x: 3.1, y: 0, z: 6.5, turn: 26 },
};
export const CARS = Object.keys(SPOTS);
export const spotOf = (car: string): Spot => SPOTS[car] ?? { x: 0, y: 0, z: 0, turn: 0 };
/** Beside the cars: somebody large from a track of this world, and the golden drum of the parade in front of him. */
export const GIANT: Spot = { x: -1, y: 0, z: -15.6, turn: -28 };
export const DRUM: Spot = { x: 5.6, y: 0, z: -11.6, turn: 20 };
/** On a plinth: the pole of the flag behind the car, the golden print in front of it. */
export const POLE: Vector3Tuple = [-2.55, PLINTH, 1.42];
export const PRINT: Vector3Tuple = [2.32, PLINTH + 0.075, 0];
