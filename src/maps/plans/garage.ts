import type { TrackPlan } from '../plan';

/** Car repair shop. Clockwise: start on the bench, up the wooden side, over the pit onto a car, down to the metal deck. */
export const GARAGE: TrackPlan = {
  name: 'Garage',
  color: '#d3532a',
  laps: 3,
  theme: 'garage',
  dirt: 'oil',
  layout: [
    [10, 128], [-60, 128], [-120, 124], [-165, 102], [-186, 62], [-188, 15],
    [-184, -30, 4], [-166, -74, 8], [-128, -102, 11], [-75, -112, 12], [-15, -114, 12], [45, -112, 12],
    [100, -106, 8], [150, -94, 7], [190, -66, 6], [206, -22, 4.5], [210, 28, 2.5], [214, 80, 0.5],
    [200, 124], [160, 148], [112, 146], [62, 134],
  ],
  jumps: [{ at: 266, gap: 25, ramp: 17, lift: 2.8 }, { at: 590, gap: 22 }],
  surfaces: [{ from: 95, to: 320, kind: 'wood' }, { from: 640, to: 905, kind: 'metal' }],
  shortcuts: [
    // Through a rusty exhaust pipe: a little shorter and safe, but there are no crates inside.
    { kind: 'pipe', layout: [[118, -98, 7.6], [142, -82, 7.2], [166, -50, 6], [187, -12, 4.2], [202, 16, 3]], half: 4.6, open: false, lure: 0.45 },
    // Over the pit on a wrench: much shorter, but one bump and the car is down.
    { kind: 'wrench', layout: [[205, 40, 2], [167, 63, 1.5], [129.5, 85.5, 1], [92, 108, 0.5], [54, 131, 0]], half: 4.4, open: true, lure: 0.35 },
  ],
};
