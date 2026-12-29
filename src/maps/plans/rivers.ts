import type { TrackPlan } from '../plan';
import { Pen } from './pen';
import { BRIDGE, FAST, POND, RIVER, TUNNEL, besideRiver, onTheLeft, overTunnel, underBridge } from './ways';

/** Under green northern lights: the river beside the road, a tunnel under the ice and a bridge over it. */
export const RIVERS: TrackPlan = {
  ...FAST, name: 'Frozen River', road: 3, color: '#2fa89a', air: 'aurora', par: 52.7, ace: 50.5, crates: [8, 8, 8],
  ...new Pen()
    .go(260).wall('right', (p) => p.go(40).left(110, 115, 6).go(50))
    .go(80).way(RIVER, besideRiver)
    .go(60).left(75, 115, -6)
    .go(140).way(TUNNEL, overTunnel)
    .go(90).left(90, 115)
    .go(100).jump(30, POND).go(90)
    .right(55, 120, 6).go(40)
    .wall('right', (p) => p.go(30).left(105, 110, -6).go(50))
    .go(90).way(...onTheLeft(BRIDGE, underBridge))
    .go(110).left(35, 130).go(90).home(),
};
