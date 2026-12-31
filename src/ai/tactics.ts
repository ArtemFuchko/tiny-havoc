import { foremost, standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { headingAt } from '../maps/track';
import { angleDelta } from '../core/math';
import { pace } from '../core/pace';
import type { ActionId, SuperId } from '../vehicles/specs';
import { anybodyAhead, harpoonRange, harpoonTarget, nearestAhead, shootsBack, useAction, useSuper } from '../weapons/abilities';
import { runaway } from './chase';

const HOLDS = 0.35; // how often they still shoot at each other while somebody gets away
/** Metres of a fast track, everything is further apart there. */
const far = (metres: number): number => metres * pace.now;

const others = (car: Racer, test: (gap: number, side: number) => boolean): number =>
  state.racers.filter((r) => r !== car && !r.finished && r.stun <= 0 && test(r.progress - car.progress, Math.abs(r.offset - car.offset))).length;
const inSights = (car: Racer): boolean => others(car, (gap, side) => gap > 5 && gap < far(48) && side < 2 + gap * 0.06) > 0;
const MIRROR = 0.35; // how often they look into it
/** Nobody in front, but somebody right behind the car. */
const behindMe = (car: Racer): boolean => Math.random() < MIRROR && shootsBack(car) && others(car, (gap, side) => gap < -5 && gap > -far(34) && side < 2.5) > 0;
const straightRoad = (car: Racer): boolean => Math.abs(angleDelta(headingAt(car.progress), headingAt(car.progress + far(70)))) < 0.5;

const ACTION_MOMENT: Record<ActionId, (car: Racer) => boolean> = {
  turbo: (car) => others(car, (gap, side) => gap > 3 && gap < far(24) && side < 5) > 0 || (state.mode !== 'hunt' && straightRoad(car)),
  plasma: (car) => inSights(car) || behindMe(car),
  spikes: (car) => inSights(car) || behindMe(car),
  ball: (car) => inSights(car) || behindMe(car),
  tyre: (car) => others(car, (gap, side) => gap > 4 && gap < far(40) && side < 7) > 0 || behindMe(car),
  heart: (car) => nearestAhead(car, far(75)) !== undefined || behindMe(car),
  rocket: (car) => nearestAhead(car, far(75)) !== undefined || behindMe(car),
  mine: (car) => others(car, (gap, side) => (gap < -3 && gap > -far(32) && side < 4) || (gap > 5 && gap < 11 && side < 2)) > 0,
};

const SUPER_MOMENT: Record<SuperId, (car: Racer) => boolean> = {
  oil: (car) => others(car, (gap) => gap < -8 && gap > -far(75)) > 0,
  swap(car) {
    const target = anybodyAhead(car);
    return target !== undefined && target.progress - car.progress > 12;
  },
  harpoon: (car) => harpoonTarget(car, harpoonRange() * 0.9) !== undefined,
  carousel: (car) => others(car, (gap) => Math.abs(gap) < 22) > 1,
  hearts: (car) => others(car, (gap) => Math.abs(gap) < far(60)) > 1,
  broadside: (car) => others(car, (gap, side) => gap > -3 && gap < far(35) && side < 8) > 0,
  airstrike: (car) => foremost() !== car || others(car, (gap) => gap > -60) > 0,
  ram: (car) => others(car, (gap) => gap > -4 && gap < far(40)) > 0,
};

/** Hunters keep their weapons for whoever leads. While somebody gets away the others do so too, instead of holding each other up. */
function worthIt(car: Racer): boolean {
  if (state.mode === 'hunt') return true;
  const [lead] = standings();
  if (!lead || lead === car || car.spec.super === 'airstrike' || lead.progress - car.progress < far(75)) return true;
  return car.hunter ? Math.random() < HOLDS / 2 : !runaway() || Math.random() < HOLDS;
}

/** Presses the two buttons for a rival, a little late and not every time, like a person would. */
export function useButtons(car: Racer, dt: number): void {
  if (Math.random() > dt * state.rivals.reaction * (1 + car.eager) || !worthIt(car)) return;
  if (car.superMeter >= 1 && SUPER_MOMENT[car.spec.super](car)) useSuper(car);
  else if (car.charges > 0 && ACTION_MOMENT[car.spec.action](car)) useAction(car);
}
