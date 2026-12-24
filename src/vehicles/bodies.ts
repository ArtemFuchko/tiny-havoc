import type { Station } from './shapes';
import type { CarKind } from './specs';

/** Bottom or top edge of the cabin: front x, rear x, half width, height. */
export type CabinEdge = readonly [front: number, rear: number, halfWidth: number, y: number];

/** Proportions of a car type: chunky toy shapes with flat, faceted panels. */
export interface BodyPlan {
  shell: readonly Station[]; // tail to nose
  cabin: { base: CabinEdge; roof: CabinEdge };
  wheels: { rear: Axle; front: Axle };
  headlights: { y: number; z: number; w: number; h: number };
  taillights: { y: number; z: number; w: number; h: number };
}
export interface Axle { x: number; radius: number; width: number }

export const BODIES: Record<CarKind, BodyPlan> = {
  muscle: {
    shell: [[-2.35, 0.96, 0.5, 0.9, 1.06], [-2.2, 1.04, 0.36, 0.98, 1.16], [-1.4, 1.1, 0.3, 1.0, 1.2], [-0.4, 1.03, 0.28, 0.94, 1.12], [0.7, 1.02, 0.28, 0.92, 1.1], [1.5, 1.05, 0.3, 0.9, 1.05], [2.2, 1.0, 0.36, 0.84, 0.97], [2.36, 0.93, 0.48, 0.78, 0.9]],
    cabin: { base: [0.55, -1.75, 0.92, 1.08], roof: [-0.2, -1.0, 0.7, 1.68] },
    wheels: { rear: { x: -1.42, radius: 0.55, width: 0.52 }, front: { x: 1.42, radius: 0.5, width: 0.44 } },
    headlights: { y: 0.72, z: 0.66, w: 0.36, h: 0.22 },
    taillights: { y: 0.86, z: 0.62, w: 0.46, h: 0.17 },
  },
  coupe: {
    shell: [[-2.2, 0.92, 0.5, 0.98, 1.12], [-2.05, 1.02, 0.36, 1.06, 1.24], [-1.35, 1.1, 0.3, 1.04, 1.24], [-0.3, 1.0, 0.27, 0.92, 1.12], [0.7, 1.0, 0.27, 0.88, 1.07], [1.45, 1.06, 0.28, 0.88, 1.03], [2.05, 0.97, 0.32, 0.76, 0.9], [2.26, 0.84, 0.42, 0.66, 0.78]],
    cabin: { base: [0.72, -1.8, 0.9, 1.08], roof: [-0.12, -0.9, 0.68, 1.7] },
    wheels: { rear: { x: -1.38, radius: 0.55, width: 0.5 }, front: { x: 1.38, radius: 0.52, width: 0.44 } },
    headlights: { y: 0.71, z: 0.65, w: 0.42, h: 0.14 },
    taillights: { y: 0.9, z: 0.6, w: 0.5, h: 0.13 },
  },
  super: {
    shell: [[-2.22, 0.94, 0.46, 0.94, 1.08], [-2.06, 1.06, 0.34, 1.06, 1.22], [-1.35, 1.14, 0.28, 1.06, 1.24], [-0.4, 1.0, 0.24, 0.88, 1.1], [0.5, 0.98, 0.24, 0.82, 1.0], [1.4, 1.1, 0.25, 0.86, 0.96], [2.1, 1.0, 0.28, 0.62, 0.74], [2.42, 0.8, 0.34, 0.5, 0.58]],
    cabin: { base: [0.95, -1.55, 0.88, 1.02], roof: [0.0, -0.75, 0.62, 1.58] },
    wheels: { rear: { x: -1.38, radius: 0.57, width: 0.56 }, front: { x: 1.42, radius: 0.52, width: 0.46 } },
    headlights: { y: 0.66, z: 0.7, w: 0.44, h: 0.1 },
    taillights: { y: 0.92, z: 0.62, w: 0.56, h: 0.09 },
  },
  proto: {
    shell: [[-2.4, 0.86, 0.44, 0.8, 0.92], [-2.2, 0.98, 0.32, 0.86, 1.0], [-1.4, 1.0, 0.24, 0.84, 1.02], [-0.4, 0.86, 0.22, 0.76, 0.98], [0.6, 0.84, 0.22, 0.7, 0.9], [1.5, 0.92, 0.24, 0.66, 0.8], [2.2, 0.96, 0.26, 0.5, 0.6], [2.52, 0.84, 0.3, 0.4, 0.46]],
    cabin: { base: [0.8, -1.9, 0.66, 0.92], roof: [0.0, -0.7, 0.42, 1.46] },
    wheels: { rear: { x: -1.5, radius: 0.6, width: 0.56 }, front: { x: 1.5, radius: 0.54, width: 0.48 } },
    headlights: { y: 0.62, z: 0.76, w: 0.36, h: 0.09 },
    taillights: { y: 0.78, z: 0.56, w: 0.56, h: 0.08 },
  },
  jeep: {
    shell: [[-1.95, 0.94, 0.5, 1.12, 1.2], [-1.85, 0.98, 0.42, 1.16, 1.26], [-0.9, 0.98, 0.4, 1.16, 1.26], [0.3, 0.98, 0.4, 1.14, 1.24], [0.6, 0.9, 0.4, 1.14, 1.26], [1.5, 0.84, 0.42, 1.1, 1.22], [1.86, 0.8, 0.44, 1.06, 1.16], [1.92, 0.76, 0.5, 1.0, 1.1]],
    cabin: { base: [0.48, -1.7, 0.86, 1.2], roof: [0.14, -1.5, 0.76, 2.0] },
    wheels: { rear: { x: -1.3, radius: 0.76, width: 0.66 }, front: { x: 1.36, radius: 0.74, width: 0.62 } },
    headlights: { y: 0.92, z: 0.56, w: 0.26, h: 0.26 },
    taillights: { y: 0.98, z: 0.76, w: 0.22, h: 0.26 },
  },
};
