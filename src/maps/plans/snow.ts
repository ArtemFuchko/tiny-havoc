import type { TrackPlan } from '../plan';
import { Pen, type Way } from './pen';

// The first track with ways to choose from. Both roads take the same time: a way is for getting away from the crowd, or for the crates that wait on a loop, a spiral or over a pond.
const LOOP: Way = { kind: 'loop', half: 8, open: false, lure: 0.4, side: 1, leaves: 9.5, returns: 9.5 };
const SPIRAL: Way = { kind: 'spiral', half: 7, open: false, lure: 0.35, side: 1, wall: 32, leaves: 32, returns: -9.5 };
const BRIDGE: Way = { kind: 'bridge', half: 9, open: false, lure: 0.45, rise: 13, leaves: 9.5, returns: -9.5, draw: (p) => p.right(24, 150).left(48, 150).right(24, 150).left(24, 150).right(48, 150).left(24, 150) };
const LAKE: Way = { kind: 'lake', half: 9, open: false, lure: 0.45, grip: 0.38, leaves: 9.5, returns: 9.5, draw: (p) => p.right(34, 160).left(68, 160).right(34, 160) };

/** Stays hidden until the whole world drives like this: `?track=snow`. */
export const SNOW: TrackPlan = {
  name: 'Snow Ways', color: '#4a86d8', laps: 1, theme: 'winter', dirt: 'snow', half: 19, pace: 1.9, par: 56.5,
  ...new Pen()
    .go(260).way(LOOP, (p) => p.left(90, 75).right(180, 75).left(90, 75))
    .go(110).right(90, 120, 6).go(90)
    .go(130).way(SPIRAL, (p) => p.go(60).right(42, 100).left(84, 100).right(42, 100))
    .go(230).right(90, 110, -6)
    .go(110).jump(30, { half: 9.5, ramp: 26, lift: 1.7 }).go(60)
    .right(65, 100, 7).go(50)
    .wall('right', (p) => p.go(40).left(130, 105).go(40))
    .jump(26, { ramp: 26, lift: 1.7 }).right(65, 100, -7)
    .go(130).right(90, 110)
    .go(60).way(LAKE, (p) => p.left(34, 160).right(68, 160).left(34, 160))
    .go(70).way(BRIDGE, (p) => p.left(24, 150).right(48, 150).left(24, 150).right(24, 150).left(48, 150).right(24, 150))
    .go(60).right(90, 110).go(40).home(),
};
