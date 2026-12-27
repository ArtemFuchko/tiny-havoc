import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { LAKE, LEAP, LOOP, YARDS, aroundLoop, besideLake, underBridge } from './ways';

/** The final: two laps, the first in the morning, the second in the evening. In between a giant truck tips its load and leaves a ramp on the road. */
export const WRENCH: TrackPlan = {
  ...YARDS, name: 'Wrench Cup', road: 2, color: '#6a5ac8', air: 'evening', laps: 2, par: 77.5, ace: 73.6, crates: [13, 12, 12],
  ...new Pen()
    .go(170).way(LEAP, underBridge)
    .go(50).right(95, 112, 6)
    .go(70).way(LOOP, aroundLoop)
    .go(60).wall('left', (p) => p.go(40).right(88, 112).go(50))
    .go(100).press().go(60)
    .way(LAKE, besideLake)
    .go(60).right(88, 112, -6)
    .go(190).slide(1).home(),
  finish: undefined,
};
