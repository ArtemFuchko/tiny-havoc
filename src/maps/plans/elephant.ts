import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { JUNGLES, POND, SPIRAL, WASH, besideWash, onTheLeft, underSpiral } from './ways';

/** A violet storm: a way behind a waterfall, and an elephant whose sneeze throws cars over everybody else. */
export const ELEPHANT: TrackPlan = {
  ...JUNGLES, name: 'Elephant Sneeze', color: '#7a5ac0', air: 'storm', par: 54, ace: 52.2, shields: 0.5, crates: [11, 2, 12],
  ...new Pen()
    .go(210).way(...onTheLeft(WASH, besideWash))
    .go(60).right(90, 112, 5).go(50)
    .sneeze('right').go(40)
    .right(70, 112).go(60)
    .wall('right', (p) => p.go(40).left(75, 110, -5).go(50))
    .go(80).way(SPIRAL, underSpiral)
    .go(90).right(95, 112).go(60)
    .jump(30, POND).go(40)
    .sneeze('left').go(20)
    .right(85, 112, 5).go(50)
    .wall('left', (p) => p.go(40).right(50, 112, -5).go(50))
    .go(60).home(),
};
