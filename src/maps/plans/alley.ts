import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, LOOP, POND, WASH, YARDS, aroundLoop, besideWash, underBridge } from './ways';

/** The start of the Yard, at noon: through the car wash, over a pond of oil, around a ring of tyres. */
export const ALLEY: TrackPlan = {
  ...YARDS, name: 'Tyre Alley', road: 2, color: '#d8542a', par: 50.9, ace: 48.4, crates: [10, 12, 12],
  ...new Pen()
    .go(250).wall('left', (p) => p.go(40).right(100, 110, 6).go(50))
    .go(90).way(WASH, besideWash)
    .go(70).right(80, 110, -6)
    .go(170).jump(30, POND).go(90)
    .left(70, 120).go(50).right(115, 105, 5)
    .go(110).way(LOOP, aroundLoop)
    .go(90).wall('left', (p) => p.go(40).right(80, 108, -5).go(50))
    .go(60).jump(28, POND).go(50)
    .way(BRIDGE, underBridge)
    .go(90).right(55, 115).go(90).home(),
};
