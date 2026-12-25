import type { Splash } from '../core/screen';

/** Everything a map says about its road. Metres; y is the height, z grows to the right of a car that drives to +x. */
export interface TrackPlan {
  name: string;
  color: string; // of its button in the menu
  laps: number;
  theme: 'stadium' | 'garage' | 'street' | 'desk'; // which surroundings to build
  dirt: Splash; // what flies onto the glass from under the wheels
  layout: readonly (readonly [x: number, z: number, y?: number])[]; // closed loop, the first point is the start line
  jumps: readonly Jump[];
  surfaces?: readonly Surface[]; // asphalt where nothing is said
  shortcuts: readonly Shortcut[];
}

export type SurfaceKind = 'asphalt' | 'wood' | 'metal' | 'mat';
/** What the road is made of between two places, metres after the start line. */
export interface Surface { from: number; to: number; kind: SurfaceKind }

/** A ramp that throws cars over a hole. The road behind the hole goes on at its usual height. */
export interface Jump {
  at: number; // metres after the start line where the ramp ends
  gap: number; // length of the hole
  ramp?: number; // length of the ramp
  lift?: number; // height of its edge above the road
  wet?: boolean; // whoever falls in takes some of it along on the glass
}

/** Another way between two places of the loop. */
export interface Shortcut {
  kind: 'planks' | 'pipe' | 'wrench' | 'boot' | 'case' | 'ruler'; // what it looks like
  layout: readonly (readonly [x: number, z: number])[]; // open line that starts and ends on the main road and takes its heights from there
  half: number; // half width a car centre may use
  open: boolean; // no barriers: a car that leaves the road falls
  lure: number; // share of rivals that dare to take it, 0..1
}
