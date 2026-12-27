import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { LAKE, PIPE, SPIRAL, YARDS, besideLake, besidePipe, underSpiral } from './ways';

/** A shower while the sun shines: tin walls in a row, and a rusty pipe so large that one can drive on its ceiling. */
export const RUST: TrackPlan = {
  ...YARDS, name: 'Rusty Wall', road: 2, color: '#5f7fa8', air: 'shower', par: 50.3, ace: 48, crates: [10, 12, 12],
  ...new Pen()
    .go(290).wall('right', (p) => p.go(40).left(120, 108, 6).go(50))
    .go(80).way(PIPE, besidePipe)
    .go(70).wall('left', (p) => p.go(40).right(80, 112).go(50))
    .wall('right', (p) => p.go(40).left(140, 108, -6).go(50))
    .go(110).way(SPIRAL, underSpiral)
    .go(150).left(95, 110)
    .go(70).way(LAKE, besideLake)
    .go(60).right(50, 115, 5).go(60)
    .wall('right', (p) => p.go(40).left(105, 110).go(50))
    .go(80).jump(26, { ramp: 26, lift: 1.7 }).go(120).right(16, 200, -5).go(90).home(),
};
