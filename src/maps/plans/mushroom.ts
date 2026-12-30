import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, JUNGLES, LAKE, besideLake, onTheLeft, underBridge } from './ways';

/** The start of the Jungle, on a morning as green as mint: twice three mushrooms throw cars from one to the next, higher every time. */
export const MUSHROOM: TrackPlan = {
  ...JUNGLES, name: 'Mushroom Hop', color: '#e2463a', par: 57, ace: 54.6, crates: [8, 2, 9],
  ...new Pen()
    .go(190).mushrooms('right').go(10)
    .left(95, 112, 5).go(70)
    .way(BRIDGE, underBridge)
    .go(60).wall('left', (p) => p.go(40).right(80, 110, 5).go(50))
    .go(50).left(75, 115).go(50)
    .way(...onTheLeft(LAKE, besideLake))
    .go(50).left(90, 112, -5).go(50)
    .mushrooms('left').go(10)
    .left(65, 112, -5).go(50)
    .wall('right', (p) => p.go(40).left(50, 125).go(50))
    .go(180).home(),
};
