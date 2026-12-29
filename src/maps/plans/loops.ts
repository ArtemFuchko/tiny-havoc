import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, FAST, LAKE, POND, TWO_LOOPS, aroundLoops, besideLake, onTheLeft, underBridge } from './ways';

/** Under a violet sky with a huge moon: two loops side by side, a road around both. */
export const LOOPS: TrackPlan = {
  ...FAST, name: 'Double Loop', road: 4, color: '#8a5cd8', air: 'violet', par: 55.6, ace: 53.1, crates: [10, 11, 10],
  ...new Pen()
    .go(250).wall('left', (p) => p.go(40).right(120, 110, 6).go(50))
    .go(110).way(...onTheLeft(BRIDGE, underBridge))
    .go(70).right(80, 110, -6)
    .go(240).way(TWO_LOOPS, aroundLoops)
    .go(100).left(60, 115, 6).go(60)
    .wall('left', (p) => p.go(40).right(150, 105, -6).go(50))
    .go(60).way(LAKE, besideLake)
    .go(60).jump(30, POND).go(60)
    .left(55, 120, 5).go(50)
    .wall('left', (p) => p.go(40).right(125, 105, -5).go(50))
    .go(20).jump(30, POND).go(20).home(),
};
