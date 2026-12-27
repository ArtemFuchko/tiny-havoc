import { state } from '../core/state';
import { PRESS, isLow, plateOver } from '../maps/press';
import { TRACK_LENGTH, plan } from '../maps/track';
import { flatten } from '../weapons/damage';

// Whoever is under a plate of the scrap press when it comes down drives on as a pancake for a while.
const CAR = 1.6; // metres from the middle of a car to its front

export function updatePresses(): void {
  for (const { at } of plan.presses ?? []) for (const car of state.racers) {
    if (car.route || car.finished || car.out) continue;
    const far = (((car.progress - at) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;
    const side = plateOver(car.offset, 0.8);
    if (side && Math.abs(far) < PRESS.long + CAR && isLow(side, state.elapsed)) flatten(car);
  }
}
