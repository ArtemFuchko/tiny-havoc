import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, JUNGLES, LEAP, POND, onTheLeft, underBridge } from './ways';

/** The sun goes down over the palms: twice giant coconuts roll along the road, and one of them is so large that the road goes through it. */
export const COCONUT: TrackPlan = {
  ...JUNGLES, name: 'Coconut Rush', color: '#c8762e', air: 'coral', par: 47, ace: 45.1, crates: [9, 2, 11],
  ...new Pen()
    .go(140).coconuts((p) => p.go(240, 3).left(40, 190, 3).go(180))
    .left(60, 115, 3).go(80)
    .way(BRIDGE, underBridge)
    .go(60).wall('right', (p) => p.go(40).left(90, 110).go(50))
    .go(70).way(...onTheLeft(LEAP, underBridge))
    .go(70).left(85, 115, -4).go(60)
    .coconuts((p) => p.go(200, -3).right(35, 200, -2).go(170))
    .go(50).jump(28, POND).go(40)
    .left(75, 112).go(120).home(),
};
