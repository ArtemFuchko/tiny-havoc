import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, JUNGLES, LAKE, besideLake, onTheLeft, underBridge } from './ways';

/** The start of the Jungle, on a morning as green as mint: twice three mushrooms throw cars from one to the next, higher every time. */
export const MUSHROOM: TrackPlan = {
  ...JUNGLES, name: 'Mushroom Hop', color: '#e2463a',
  ...new Pen()
    .go(210).mushrooms('right').go(20)
    .left(95, 112, 5).go(90)
    .way(BRIDGE, underBridge)
    .go(80).wall('left', (p) => p.go(40).right(95, 110, 5).go(50))
    .go(70).left(60, 115).go(60)
    .way(...onTheLeft(LAKE, besideLake))
    .go(60).left(75, 112, -5).go(90)
    .mushrooms('left')
    .left(110, 112, -5).go(120)
    .wall('right', (p) => p.go(40).left(70, 112).go(50))
    .go(90).home(),
};
