import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { headingAt } from '../maps/track';
import { angleDelta } from '../core/math';
import type { ActionId, SuperId } from '../vehicles/specs';
import { nearestAhead, useAction, useSuper } from '../weapons/abilities';

const others = (car: Racer, test: (gap: number, side: number) => boolean): number =>
  state.racers.filter((r) => r !== car && !r.finished && r.stun <= 0 && test(r.progress - car.progress, Math.abs(r.offset - car.offset))).length;
const inSights = (car: Racer): boolean => others(car, (gap, side) => gap > 5 && gap < 48 && side < 2 + gap * 0.06) > 0;
const straightRoad = (car: Racer): boolean => Math.abs(angleDelta(headingAt(car.progress), headingAt(car.progress + 70))) < 0.5;

const ACTION_MOMENT: Record<ActionId, (car: Racer) => boolean> = {
  turbo: (car) => others(car, (gap, side) => gap > 3 && gap < 24 && side < 5) > 0 || (state.mode !== 'hunt' && straightRoad(car)),
  plasma: inSights,
  spikes: inSights,
  ball: inSights,
  tyre: (car) => others(car, (gap, side) => gap > 4 && gap < 40 && side < 7) > 0,
  heart: (car) => nearestAhead(car, 75) !== undefined,
  rocket: (car) => nearestAhead(car, 75) !== undefined,
  mine: (car) => others(car, (gap, side) => (gap < -3 && gap > -32 && side < 4) || (gap > 5 && gap < 11 && side < 2)) > 0,
};

const SUPER_MOMENT: Record<SuperId, (car: Racer) => boolean> = {
  oil: (car) => others(car, (gap) => gap < -8 && gap > -75) > 0,
  swap(car) {
    const target = nearestAhead(car, Infinity);
    return target !== undefined && target.progress - car.progress > 12;
  },
  harpoon: (car) => nearestAhead(car, 75) !== undefined,
  carousel: (car) => others(car, (gap) => Math.abs(gap) < 22) > 1,
  hearts: (car) => others(car, (gap) => Math.abs(gap) < 60) > 1,
  broadside: (car) => others(car, (gap, side) => gap > -3 && gap < 35 && side < 8) > 0,
  airstrike: (car) => standings()[0] !== car || others(car, (gap) => gap > -60) > 0,
  ram: (car) => others(car, (gap) => gap > -4 && gap < 40) > 0,
};

/** Presses the two buttons for a rival, a little late and not every time, like a person would. */
export function useButtons(car: Racer, dt: number): void {
  if (Math.random() > dt * state.rivals.reaction) return;
  if (car.superMeter >= 1 && SUPER_MOMENT[car.spec.super](car)) useSuper(car);
  else if (car.charges > 0 && ACTION_MOMENT[car.spec.action](car)) useAction(car);
}
