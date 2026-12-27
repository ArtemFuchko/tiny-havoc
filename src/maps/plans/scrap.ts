import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, LOOP, POND, SPIRAL, YARDS, aroundLoop, underBridge, underSpiral } from './ways';

/** A golden afternoon in the scrap yard: twice the press comes down on the road, and whoever is under it drives on as a pancake. */
export const SCRAP: TrackPlan = {
  ...YARDS, name: 'Scrap Loop', road: 2, color: '#c9862a', air: 'dusty', par: 52.3, ace: 49.7, crates: [10, 10, 11],
  ...new Pen()
    .go(230).press().go(60)
    .left(95, 115, 6).go(120)
    .way(LOOP, aroundLoop)
    .go(110).right(60, 115).go(80).left(110, 110, -6).go(130)
    .way(SPIRAL, underSpiral)
    .go(100).left(70, 112).go(70).press().go(60)
    .right(65, 112).go(50)
    .wall('right', (p) => p.go(40).left(120, 108, 5).go(50))
    .go(60).way(BRIDGE, underBridge)
    .go(60).jump(28, POND).go(50).left(75, 115, -5).home(),
};
