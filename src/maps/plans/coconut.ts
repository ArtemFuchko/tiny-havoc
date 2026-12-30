import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, JUNGLES, LEAP, POND, onTheLeft, underBridge } from './ways';

/** The sun goes down over the palms: twice giant coconuts roll along the road, and one of them is so large that the road goes through it. */
export const COCONUT: TrackPlan = {
  ...JUNGLES, name: 'Coconut Rush', color: '#c8762e', air: 'coral',
  ...new Pen()
    .go(150).coconuts((p) => p.go(250, 3).left(40, 190, 3).go(190))
    .left(60, 115, 3).go(100)
    .way(BRIDGE, underBridge)
    .go(70).wall('right', (p) => p.go(40).left(90, 110).go(50))
    .go(110).left(75, 115, -4).go(70)
    .coconuts((p) => p.go(200, -3).right(35, 200, -2).go(170))
    .go(60).jump(28, POND).go(50)
    .left(95, 112).go(90)
    .way(...onTheLeft(LEAP, underBridge))
    .go(70).left(40, 130).go(90).home(),
};
