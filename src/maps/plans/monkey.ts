import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { JUNGLES, LAKE, POND, SPIRAL, besideLake, onTheLeft, underSpiral } from './ways';

/** Mist hangs between the trees: three monkeys steal charges and throw them far ahead, a spiral of lianas takes cars out of their reach. */
export const MONKEY_TOLL: TrackPlan = {
  ...JUNGLES, name: 'Monkey Toll', color: '#4f9a6a', air: 'mist',
  ...new Pen()
    .go(260).toll('left').go(60)
    .right(85, 112, 5).go(110)
    .wall('left', (p) => p.go(40).right(80, 110).go(50))
    .go(60).toll('right').go(40)
    .way(...onTheLeft(SPIRAL, underSpiral))
    .go(100).left(80, 112, -5).go(70)
    .jump(30, POND).go(60)
    .right(120, 112).go(90)
    .way(LAKE, besideLake)
    .go(60).toll('left').go(50)
    .wall('right', (p) => p.go(40).left(70, 112, 5).go(50))
    .go(70).right(100, 112, -5).go(110).home(),
};
