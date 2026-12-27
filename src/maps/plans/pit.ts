import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { LAKE, LEAP, LOOP, POND, YARDS, aroundLoop, besideLake, underBridge } from './ways';

/** The sun goes down over black lakes: three pits to jump over, and a bridge without a middle that throws cars over everybody else. */
export const PIT: TrackPlan = {
  ...YARDS, name: 'Oil Pit', road: 2, color: '#e0587a', air: 'sunset', par: 53.3, ace: 50.8, crates: [13, 13, 16],
  ...new Pen()
    .go(260).jump(30, POND).go(40)
    .right(90, 115, 6).go(110)
    .way(LEAP, underBridge)
    .go(90).right(100, 110, -6).go(60)
    .way(LAKE, besideLake)
    .go(60).jump(28, POND).jump(28, POND)
    .go(40).left(65, 115).go(70).right(120, 108).go(80)
    .way(LOOP, aroundLoop)
    .go(80).wall('left', (p) => p.go(40).right(90, 108, 5).go(50))
    .go(60).left(45, 120, -5).go(130).right(60, 120).home(),
};
