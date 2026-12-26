import type { TrackPlan } from '../plan';
import { Pen, type Way } from './pen';

// The first track with ways to choose from. The main road is easy and longer, whoever dares takes the loop, the spiral or the frozen lake.
const LOOP: Way = { kind: 'loop', half: 8, open: false, lure: 0.4, side: 1, leaves: 9.5, returns: 9.5 };
const SPIRAL: Way = { kind: 'spiral', half: 7, open: false, lure: 0.35, side: 1, wall: 32, leaves: 32, returns: -9.5 };
const LAKE: Way = { kind: 'lake', half: 9, open: false, lure: 0.45, grip: 0.38, leaves: 9.5, returns: 9.5 };

/** Stays hidden until the whole world drives like this: `?track=snow`. */
export const SNOW: TrackPlan = {
  name: 'Snow Ways', color: '#4a86d8', laps: 1, theme: 'winter', dirt: 'snow', half: 19, pace: 1.9, par: 52.8,
  ...new Pen()
    .go(260)
    .way(LOOP, (p) => p.left(90, 80).go(58).right(180, 80).go(58).left(90, 80))
    .go(110).right(90, 120, 6).go(90)
    .go(130).way(SPIRAL, (p) => p.go(60).right(80, 75).go(34).left(160, 75).go(34).right(80, 75))
    .go(190).right(90, 110, -6)
    .go(110).jump(30, { half: 9.5, ramp: 26, lift: 1.7 }).go(60)
    .right(65, 100, 7).go(50)
    .wall('right', (p) => p.go(40).left(130, 105).go(40))
    .jump(26, { ramp: 26, lift: 1.7 }).right(65, 100, -7)
    .go(130).right(90, 110)
    .go(110).way(LAKE, (p) => p.left(68, 145).right(136, 145).left(68, 145))
    .go(150).right(90, 110).go(40).home(),
};
