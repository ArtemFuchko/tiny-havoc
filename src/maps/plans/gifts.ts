import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { FAST, LAKE, LOOP, POND, aroundLoop, besideLake, onTheLeft } from './ways';

/** An evening full of lanterns: five holes to jump over, the last one inside a giant present. */
export const GIFTS: TrackPlan = {
  ...FAST, name: 'Gift Run', road: 3, color: '#e08a3a', air: 'amber', par: 52.6, ace: 50.2, crates: [16, 18, 22],
  ...new Pen()
    .go(250).jump(30, POND).go(60)
    .left(110, 120, 6).go(190)
    .jump(28, POND).jump(28, POND).jump(28, POND)
    .go(30).right(50, 130).go(60)
    .wall('right', (p) => p.go(30).left(175, 112, -6).go(60))
    .go(220).way(LOOP, aroundLoop)
    .go(140).right(45, 130).go(70).way(...onTheLeft(LAKE, besideLake))
    .go(40).wall('right', (p) => p.go(30).left(105, 115, 4).go(40)).go(130).left(65, 120, -4)
    .go(250).jump(34, { half: 10.5, ramp: 28, lift: 1.9, gift: true })
    .go(60).home(),
};
