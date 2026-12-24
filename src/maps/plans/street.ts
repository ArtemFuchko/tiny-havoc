import type { TrackPlan } from '../plan';

/** Snowy city street: a figure eight. The lower road runs through a tunnel in a snow heap, the upper one flies over it. */
export const STREET: TrackPlan = {
  name: 'Snowy street',
  color: '#4a86d8',
  laps: 3,
  theme: 'street',
  dirt: 'snow',
  layout: [
    [-122, -78, 0], [-62, -40, 0], [0, 0, 0], [62, 40, 0], [118, 76, 0.5], [172, 98, 2],
    [222, 86, 4], [250, 46, 6.5], [254, -4, 9.5], [244, -52, 12.5], [206, -88, 15.5], [152, -92, 17],
    [104, -68, 17.5], [52, -34, 17.5], [0, 0, 17.5], [-52, 34, 17.5], [-104, 68, 16.5], [-152, 92, 14.5],
    [-206, 88, 12], [-242, 56, 10], [-253, 14, 8], [-254, -28, 4], [-238, -66, 1.5], [-190, -92, 0.3],
  ],
  jumps: [
    { at: 818, gap: 27, ramp: 18, lift: 3 }, // over the hole in the roof of the tunnel
    { at: 1148, gap: 23 }, // over a frozen puddle
  ],
  shortcuts: [
    // Through an old boot: in at the gaping toe, out through the torn heel.
    { kind: 'boot', layout: [[176, 98.5, 2.1], [198, 66, 4.8], [209, 22, 8.1], [212, -40, 12.4], [196, -90, 15.8]], half: 4.8, open: false, lure: 0.4 },
    // An icy plank over a storm drain, around the second jump.
    { kind: 'planks', layout: [[-164, 93, 13.8], [-190, 66, 11.6], [-207, 30, 8.8], [-212, -30, 4.2], [-204, -86, 0.6]], half: 4.4, open: true, lure: 0.35 },
  ],
};
