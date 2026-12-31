import type { CarSpec } from '../vehicles/specs';

/** How a race is won, see `src/modes`. */
export type ModeId = 'race' | 'hunt' | 'ghost' | 'knockout';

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
  y: number; // height of the wheels
  heading: number; // radians, 0 points to +x, positive turns left
  vx: number;
  vz: number;
  vy: number;
  speed: number; // signed speed along the heading
  top: number; // usual top speed
  steer: number; // smoothed steering, -1..1
  throttle: number; // last gas input, drives the exhaust
  draft: number; // 0..1, how much the air behind another car pulls
  wake: number; // the same far behind the first car
  route: number; // 0 is the main road, others are shortcuts
  sample: number; // index of the nearest track sample
  road: number; // height of the road here, goes on over holes
  slope: number; // how steep the road is, metres up per metre
  air: boolean; // no road under the wheels
  bump: number; // force of the last landing, 0..1; the screen side resets it
  offset: number; // signed distance from the centre line, positive is right
  progress: number; // metres driven past the start line, negative on the grid
  finished: boolean;
  time: number; // race time at the finish, 0 before it
  hits: number; // rivals it has hit in this race
  out: boolean; // blown up, it is not on the road any more
  // AI only
  hunter: boolean; // comes after whoever leads
  eager: number; // 0 to 1: how much a rival comes after a player who gets away
  lane: number; // preferred offset
  line: number; // offset it is steering to right now
  detour: number; // shortcut it has decided to take, 0 is none
  // Combat
  armor: number;
  charges: number; // shots for the ACTION button
  superMeter: number; // 0..1, SUPER is ready at 1
  load: number; // 0..1, in a hunt charges come by themselves
  corner: number; // Drifter earns charges in corners, 0..1
  cooldown: number;
  // Running effects, in seconds left
  turbo: number;
  ram: number;
  pulled: number; // dragged forward by the own harpoon
  stun: number; // spinning, cannot drive
  broken: boolean; // while it spins its wheels and its roof are off
  jolt: number; // shaken after a hit
  immune: number;
  shield: number;
  confused: number; // left and right are swapped
  flat: number; // pressed flat like a pancake
  bucket: number; // wears the hat of a snowman
  monkey: number; // a monkey dances on its roof
  nut: number; // rolls along inside a coconut
}

export const isBoosting = (car: Racer): boolean => car.turbo > 0 || car.ram > 0 || car.pulled > 0;
