import type { TrackPlan } from '../plan';

const SCALE = 1.5;
/** Stadium oval driven clockwise: long straight, U-turn, back straight with a gentle S, U-turn. */
const POINTS: readonly (readonly [number, number])[] = [
  [0, -32], [30, -32], [60, -32], [84, -32],
  [104, -26], [117, -11], [119, 7], [109, 24], [91, 33],
  [66, 34], [42, 31], [20, 25], [-4, 25], [-26, 31], [-50, 34], [-76, 33],
  [-98, 29], [-114, 15], [-119, -3], [-112, -20], [-96, -30],
  [-76, -32], [-50, -32], [-25, -32],
];

export const STADIUM: TrackPlan = { name: 'Stadium', color: '#5c8a38', laps: 4, theme: 'stadium', dirt: 'mud', layout: POINTS.map(([x, z]) => [x * SCALE, z * SCALE]), jumps: [], shortcuts: [] };
