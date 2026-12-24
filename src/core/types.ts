import type { CarSpec } from '../vehicles/specs';

/** What a driver (human or AI) asks the car to do this frame. */
export interface DriveInput {
  steer: number; // -1 left ... 1 right
  throttle: number; // -1 brake/reverse ... 1 gas
}

export interface Racer {
  spec: CarSpec;
  isPlayer: boolean;
  // Driving
  x: number;
  z: number;
  heading: number; // radians, 0 points to +x, positive turns left
  vx: number;
  vz: number;
  speed: number; // signed speed along the heading
  top: number; // usual top speed
  steer: number; // smoothed steering, -1..1
  throttle: number; // last gas input, drives the exhaust
  sample: number; // index of the nearest track sample
  offset: number; // signed distance from the centre line, positive is right
  progress: number; // metres driven past the start line, negative on the grid
  finished: boolean;
  // AI only
  lane: number; // preferred offset
  line: number; // offset it is steering to right now
  // Combat
  armor: number;
  charges: number; // shots for the ACTION button
  superMeter: number; // 0..1, SUPER is ready at 1
  corner: number; // Drifter earns charges in corners, 0..1
  cooldown: number;
  // Running effects, in seconds left
  turbo: number;
  ram: number;
  pulled: number; // dragged forward by the own harpoon
  stun: number; // spinning, cannot drive
  jolt: number; // shaken after a hit
  immune: number;
  shield: number;
  confused: number; // left and right are swapped
}

export const isBoosting = (car: Racer): boolean => car.turbo > 0 || car.ram > 0 || car.pulled > 0;
