import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, FAST, LOOP, SPIRAL, aroundLoop, onTheLeft, underBridge, underSpiral } from './ways';

/** The cup: two laps, first in a blizzard, then on the morning after. In between an avalanche comes down and leaves a ramp in front of the start line. */
export const BLIZZARD: TrackPlan = {
  ...FAST, name: 'Blizzard Cup', road: 3, color: '#6a7fb0', air: 'blizzard', laps: 2, par: 73, ace: 69.3, crates: [13, 12, 10],
  ...new Pen()
    .go(150).way(LOOP, aroundLoop)
    .go(90).right(95, 112, 6)
    .go(50).way(...onTheLeft(BRIDGE, underBridge))
    .go(40).right(90, 112)
    .go(130).way(SPIRAL, underSpiral)
    .go(60).right(88, 112, -6)
    .go(200).slide(-1).home(),
  finish: undefined,
};
