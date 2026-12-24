import type { TrackPlan } from '../plan';

/** A pupil's desk: up a book stack, over an open drawer, once around the globe and over the own road. */
export const DESK: TrackPlan = {
  name: 'School desk',
  color: '#f0a52a',
  laps: 3,
  theme: 'desk',
  dirt: 'ink',
  layout: [
    [-70, 118, 0], [-140, 118, 0], [-200, 118, 0.3], [-242, 101, 3.2], [-259, 59, 8.4], [-242, 17, 13.8], [-200, 0, 17.2],
    [-150, 0, 17.8], [-100, 0, 17.8], [-50, 0, 17.8], [-10, 0, 17.8], [4, 0, 17.8], [40, 0, 9.4], [54, 0, 9.4], [100, 0, 9.4],
    [160, 0, 9.8], [196.8, -15.2, 11.4], [212, -52, 13.6], [196.8, -88.8, 15.8], [160, -104, 18], [123.2, -88.8, 20], [108, -52, 21.8],
    [108, -20, 23.2], [108, 10, 23.5], [108, 40, 22.4], [106, 72, 19.4], [90, 104, 15.4], [62, 118, 12.6], [44, 118, 12.2], [10, 118, 4.4], [-4, 118, 3.4], [-34, 118, 0.5],
  ],
  jumps: [
    { at: 522, gap: 27, ramp: 18, lift: 2.8 }, // over the open drawer
    { at: 1131, gap: 20, ramp: 16, lift: 2.6 }, // over spilled ink
  ],
  surfaces: [{ from: 14, to: 112, kind: 'mat' }],
  shortcuts: [
    // Through a pencil case on the inside of the bend.
    { kind: 'case', layout: [[-180, 118, 0.1], [-201, 106, 1.8], [-214, 84, 4.8], [-217, 59, 8.6], [-214, 34, 12.4], [-201, 12, 15.8], [-180, 0.3, 17.6]], half: 4.8, open: false, lure: 0.4 },
    // Down a steel ruler that leans on the book bridge.
    { kind: 'ruler', layout: [[108, 28, 23], [89, 45, 20.9], [58, 71, 14.4], [24, 99, 7.4], [-14, 117.8, 2.4]], half: 4.6, open: true, lure: 0.35 },
  ],
};
