import type { Group } from 'three';
import type { CarModel } from '../vehicles/model';
import type { CarSpec } from '../vehicles/specs';

export type Weapon = 'BLASTER' | 'ROCKET' | 'MINE';

/** What a driver (human or AI) asks the car to do this frame. */
export interface DriveInput {
  steer: number; // -1 left ... 1 right
  throttle: number; // -1 brake/reverse ... 1 gas
  boost: boolean;
}

export interface Racer {
  spec: CarSpec;
  model: CarModel;
  mesh: Group;
  isPlayer: boolean;
  x: number;
  z: number;
  heading: number; // radians, 0 points to +x, positive turns left
  vx: number;
  vz: number;
  speed: number; // signed speed along the heading
  steer: number; // smoothed steering, -1..1
  boosting: boolean;
  sample: number; // index of the nearest track sample
  offset: number; // signed distance from the centre line, positive is right
  progress: number; // metres driven past the start line, negative on the grid
  lane: number; // preferred offset, AI only
  line: number; // offset it is steering to right now, AI only
  pace: number; // speed factor, AI only
  cooldown: number;
  finished: boolean;
  throttle: number; // last gas input, drives the exhaust
}
