import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, FAST, LAKE, LOOP, POND, SPIRAL, aroundLoop, besideLake, onTheLeft, underBridge, underSpiral } from './ways';

/** The start of the winter world: every kind of way once, and snowmen to knock over under the eyes of a giant one. */
export const SNOW: TrackPlan = {
  ...FAST, name: 'First Snow', road: 3, color: '#4a86d8', par: 56.5, ace: 53.5, crates: [10, 12, 13],
  ...new Pen()
    .go(260).way(LOOP, aroundLoop)
    .go(110).right(90, 120, 6).go(90)
    .go(130).way(SPIRAL, underSpiral)
    .skittles('left').right(90, 110, -6)
    .go(110).jump(30, POND).go(60)
    .right(65, 100, 7).go(50)
    .wall('right', (p) => p.go(40).left(130, 105).go(40))
    .jump(26, { ramp: 26, lift: 1.7 }).right(65, 100, -7)
    .go(130).right(90, 110)
    .go(60).way(...onTheLeft(LAKE, besideLake))
    .go(70).way(BRIDGE, underBridge)
    .go(60).right(90, 110).go(40).home(),
};
