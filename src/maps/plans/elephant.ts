import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { JUNGLES, POND, SPIRAL, WASH, besideWash, onTheLeft, underSpiral } from './ways';

/** A violet storm: a way behind a waterfall, and an elephant whose sneeze throws cars over everybody else. */
export const ELEPHANT: TrackPlan = {
  ...JUNGLES, name: 'Elephant Sneeze', color: '#7a5ac0', air: 'storm',
  ...new Pen()
    .go(220).way(...onTheLeft(WASH, besideWash))
    .go(70).right(90, 112, 5).go(60)
    .sneeze('right').go(40)
    .right(70, 112).go(70)
    .wall('right', (p) => p.go(40).left(95, 110, -5).go(50))
    .go(90).way(SPIRAL, underSpiral)
    .go(110).right(105, 112).go(80)
    .jump(30, POND).go(50)
    .sneeze('left').go(30)
    .right(80, 112, 5).go(70)
    .wall('left', (p) => p.go(40).right(60, 112, -5).go(50))
    .go(70).home(),
};
