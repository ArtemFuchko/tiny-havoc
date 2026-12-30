import type { Splash } from '../core/wet';
import type { Coconuts, Hops, Sneeze, Tail, Toll } from './jungle/tricks';
import type { Slide } from './slide';

/** Everything a map says about its road. Metres; y is the height, z grows to the right of a car that drives to +x. */
export interface TrackPlan {
  name: string; // also the key of its medals in the browsers of the players, never rename it
  road?: number; // counts up when the road is drawn anew: old drives of the ghost no longer fit, medals stay
  color: string; // of its button in the menu
  laps: number;
  theme: 'winter' | 'yard' | 'jungle'; // which surroundings to build
  dirt: Splash; // what flies onto the glass from under the wheels
  layout: readonly (readonly [x: number, z: number, y?: number])[]; // closed loop, the first point is the start line
  jumps: readonly Jump[];
  shortcuts: readonly Shortcut[];
  loops?: readonly DeadLoop[];
  walls?: readonly Wall[];
  slide?: Slide; // an avalanche comes down between two laps, or a truck tips its load
  presses?: readonly Press[];
  bowls?: readonly Bowl[]; // snowmen to knock over
  hops?: readonly Hops[]; // mushrooms that throw cars from one to the next
  tolls?: readonly Toll[]; // monkeys that steal charges
  coconuts?: readonly Coconuts[]; // giant ones roll along the road
  sneezes?: readonly Sneeze[]; // the trunk of an elephant is a ramp
  tails?: readonly Tail[]; // the tail of the giant snake sweeps over the road, from the second lap on
  wakes?: number; // metres: when the leader is here in the first lap, the giant snake wakes up
  half: number; // how far from the middle a car can get
  pace?: number; // how fast everybody is here, 1 where nothing is said
  shields?: number; // blue crates per kilometre, if not as many as usual: many of them help cars with little armor
  crates?: readonly [race: number, hunt: number, knockout: number]; // how many a good driver collects, for the medals
  par?: number; // seconds a clean drive along the middle takes for the race alone, for the medals of the ghost mode
  ace?: number; // the same for the best line through all bends that was found
  air?: 'aurora' | 'amber' | 'violet' | 'blizzard' | 'dusty' | 'shower' | 'sunset' | 'evening' | 'mist' | 'coral' | 'storm' | 'eclipse'; // a sky and a light of its own, otherwise that of its world
  finish?: number; // a sprint: the race ends here, metres after the start line, and not after some laps
}

/** A ring that cars drive through upside down. It needs 160 m of straight and level road. */
export interface DeadLoop { at: number; side?: 1 | -1; radius?: number }

/** Beside the road it bends up until it stands: cars can drive on it. `side` is 1 on the right. */
export interface Wall { from: number; to: number; side: 1 | -1; cut?: number } // behind `cut` only its foot is left, a spiral has taken the rest

/** A ramp that throws cars over a hole. The road behind the hole goes on at its usual height. */
export interface Jump {
  at: number; // metres after the start line where the ramp ends
  gap: number; // length of the hole
  ramp?: number; // length of the ramp
  lift?: number; // height of its edge above the road
  half?: number; // only the middle of the road jumps, this far to both sides; beside it the road goes on
  gift?: boolean; // a giant present stands over the hole, cars fly through it
}

/** Two steel plates over the road that come down in turns, one on each side of the middle. */
export interface Press { at: number }

/** Ten small snowmen stand like skittles on one half of the road: 1 on the right, -1 on the left. The first one waits at `at`. */
export interface Bowl { at: number; side: 1 | -1 }

/** Another way between two places of the loop. */
export interface Shortcut {
  kind: 'loop' | 'spiral' | 'lake' | 'river' | 'bridge' | 'tunnel' | 'pipe' | 'wash' | 'snake'; // what it looks like; a loop, a spiral and a bridge also go through the air, a tunnel under the ground, a pipe rolls itself up, a wash is a hall full of brushes or a waterfall, a snake lies there and carries the road on its back
  layout: readonly (readonly [x: number, z: number])[]; // open line that starts and ends on the main road and takes its heights from there
  half: number; // half width a car centre may use
  lure: number; // share of rivals that dare to take it, 0..1
  side?: 1 | -1; // of a loop: where it lets the car out, of a spiral: the side of its wall
  radius?: number; // of a loop
  wall?: number; // a spiral begins on the wall beside the main road, this far from the middle of it
  rise?: number; // of a bridge: how high it is in the middle; of a tunnel, less than nothing: how deep
  gap?: number; // of a bridge: its middle is missing, this many metres; cars fly over the main road
  look?: 'pink' | 'mint'; // another colour than its kind has, for two of a kind side by side
  grip?: number; // share of the usual grip, on ice that nobody has roughened
}
