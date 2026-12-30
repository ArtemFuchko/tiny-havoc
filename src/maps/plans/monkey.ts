import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { JUNGLES, LAKE, POND, SPIRAL, besideLake, onTheLeft, underSpiral } from './ways';

/** Mist hangs between the trees: five monkeys steal charges and throw them far ahead, a spiral of lianas takes cars out of their reach. */
export const MONKEY_TOLL: TrackPlan = {
  ...JUNGLES, name: 'Monkey Toll', color: '#4f9a6a', air: 'mist', par: 59, ace: 57, crates: [12, 2, 12],
  ...new Pen()
    .go(230).toll('left').go(40)
    .right(85, 112, 5).go(90)
    .wall('left', (p) => p.go(40).right(80, 110).go(50))
    .go(60).toll('right').go(40)
    .way(...onTheLeft(SPIRAL, underSpiral))
    .go(90).left(75, 112, -5).go(20).toll('left').go(20)
    .jump(30, POND).go(40)
    .right(130, 112).go(80)
    .way(LAKE, besideLake)
    .go(60).toll('left').go(50)
    .wall('right', (p) => p.go(40).left(60, 112, 5).go(50))
    .go(60).right(115, 112, -5).go(90).toll('right').go(180).home(),
};
