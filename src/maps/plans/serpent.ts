import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { JUNGLES, POND, SNAKE, besideSnake } from './ways';

/** The final: two laps, the first at noon over the back of a giant snake that is asleep. Then the moon covers the sun, and it wakes up. */
export const SERPENT: TrackPlan = {
  ...JUNGLES, name: 'Serpent Cup', color: '#3f9a3a', air: 'eclipse', par: 67, ace: 62.9, shields: 4.5, crates: [11, 3, 12], laps: 2,
  ...new Pen()
    .go(190).way(SNAKE, besideSnake)
    .go(70).left(95, 112, 5).go(50)
    .wall('right', (p) => p.go(40).left(90, 112).go(50))
    .go(70).jump(30, POND).go(60)
    .tail('left').go(30)
    .wall('left', (p) => p.go(40).right(60, 112).go(50))
    .go(60).left(120, 112, -5)
    .go(110).wake().tail('right').go(60).left(60, 115).home(),
  finish: undefined,
};
