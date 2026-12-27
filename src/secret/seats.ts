import type { Vector3Tuple } from 'three';

// Where the penguin rides on every car: metres ahead of its middle, height, aside. Low places, so he hides neither the road nor a weapon.
export const RIDER = 0.46; // 1.2 m high
const SEATS: Readonly<Record<string, Vector3Tuple>> = {
  Speedster: [-0.15, 1.88, 0],
  Tank: [0, 2.24, 0],
  Nightrider: [-0.5, 1.88, 0],
  Drifter: [-0.5, 2.42, 0], // on the tyres it carries
  Pirate: [-2.1, 2.26, 0], // behind the sail
  Cute: [0.25, 2.08, 0], // in front of the bow
  Rebel: [-1.8, 2.04, 0], // behind the harpoon
  Military: [-2.1, 2.32, 0], // behind the rockets
};
export const seatOf = (car: string): Vector3Tuple => SEATS[car] ?? [0, 2, 0];
