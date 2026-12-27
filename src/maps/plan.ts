import type { Splash } from '../core/screen';
import type { Slide } from './slide';

/** Everything a map says about its road. Metres; y is the height, z grows to the right of a car that drives to +x. */
export interface TrackPlan {
  name: string; // also the key of its medals in the browsers of the players, never rename it
  road?: number; // counts up when the road is drawn anew: old drives of the ghost no longer fit, medals stay
  color: string; // of its button in the menu
  laps: number;
  theme: 'stadium' | 'garage' | 'street' | 'desk' | 'winter' | 'yard'; // which surroundings to build
  dirt: Splash; // what flies onto the glass from under the wheels
  layout: readonly (readonly [x: number, z: number, y?: number])[]; // closed loop, the first point is the start line
  jumps: readonly Jump[];
  surfaces?: readonly Surface[]; // asphalt where nothing is said
  shortcuts: readonly Shortcut[];
  loops?: readonly DeadLoop[];
  walls?: readonly Wall[];
  slide?: Slide; // an avalanche comes down between two laps
  half?: number; // how far from the middle a car can get, usually WALL
  pace?: number; // how fast everybody is here, 1 where nothing is said
  crates?: readonly [race: number, hunt: number, knockout: number]; // how many a good driver collects, for the medals
  par?: number; // seconds a clean drive along the middle takes for the race alone, for the medals of the ghost mode
  ace?: number; // the same for the best line through all bends that was found
  air?: 'aurora' | 'amber' | 'violet' | 'blizzard'; // a sky and a light of its own, otherwise that of its world
  finish?: number; // a sprint: the race ends here, metres after the start line, and not after some laps
}

/** A ring that cars drive through upside down. It needs 160 m of straight and level road. */
export interface DeadLoop { at: number; side?: 1 | -1; radius?: number }

/** Beside the road it bends up until it stands: cars can drive on it. `side` is 1 on the right. */
export interface Wall { from: number; to: number; side: 1 | -1; cut?: number } // behind `cut` only its foot is left, a spiral has taken the rest

export type SurfaceKind = 'asphalt' | 'wood' | 'metal' | 'mat';
/** What the road is made of between two places, metres after the start line. */
export interface Surface { from: number; to: number; kind: SurfaceKind }

/** A ramp that throws cars over a hole. The road behind the hole goes on at its usual height. */
export interface Jump {
  at: number; // metres after the start line where the ramp ends
  gap: number; // length of the hole
  ramp?: number; // length of the ramp
  lift?: number; // height of its edge above the road
  half?: number; // only the middle of the road jumps, this far to both sides; beside it the road goes on
  gift?: boolean; // a giant present stands over the hole, cars fly through it
  wet?: boolean; // whoever falls in takes some of it along on the glass
}

/** Another way between two places of the loop. */
export interface Shortcut {
  kind: 'planks' | 'pipe' | 'wrench' | 'boot' | 'case' | 'ruler' | 'loop' | 'spiral' | 'lake' | 'river' | 'bridge' | 'tunnel'; // what it looks like; a loop, a spiral and a bridge also go through the air, a tunnel under the ground
  layout: readonly (readonly [x: number, z: number])[]; // open line that starts and ends on the main road and takes its heights from there
  half: number; // half width a car centre may use
  open: boolean; // no barriers: a car that leaves the road falls
  lure: number; // share of rivals that dare to take it, 0..1
  side?: 1 | -1; // of a loop: where it lets the car out, of a spiral: the side of its wall
  radius?: number; // of a loop
  wall?: number; // a spiral begins on the wall beside the main road, this far from the middle of it
  rise?: number; // of a bridge: how high it is in the middle; of a tunnel, less than nothing: how deep
  look?: 'pink' | 'mint'; // another colour than its kind has, for two of a kind side by side
  grip?: number; // share of the usual grip, on ice that nobody has roughened
}
