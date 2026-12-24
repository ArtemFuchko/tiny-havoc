/** Everything a map says about its road. Metres; y is the height, z grows to the right of a car that drives to +x. */
export interface TrackPlan {
  name: string;
  layout: readonly (readonly [x: number, z: number, y?: number])[]; // closed loop, the first point is the start line
  jumps: readonly Jump[];
  shortcuts: readonly Shortcut[];
}

/** A ramp that throws cars over a hole. The road behind the hole goes on at its usual height. */
export interface Jump {
  at: number; // metres after the start line where the ramp ends
  gap: number; // length of the hole
  ramp?: number; // length of the ramp
  lift?: number; // height of its edge above the road
}

/** Another way between two places of the loop. */
export interface Shortcut {
  layout: readonly (readonly [x: number, z: number, y?: number])[]; // open line that starts and ends on the main road
  half: number; // half width a car centre may use
  open: boolean; // no barriers: a car that leaves the road falls
  lure: number; // share of rivals that dare to take it, 0..1
}
