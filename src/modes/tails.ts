import { sound } from '../audio/sounds';
import { state } from '../core/state';
import { TAIL, sweepAt, tipAt } from '../maps/jungle/tricks';
import { avalanche } from '../maps/slide';
import { TRACK_LENGTH, headingAt, plan } from '../maps/track';
import { knock } from '../weapons/damage';

// The tail of the giant snake sweeps over a part of the road as soon as it is awake, and pushes cars to the other side.
const CAR = 1.7;
const KEEPS = 0.5; // share of the speed
const PUSH = 17; // m/s to the side

export function updateTails(): void {
  if (avalanche.since < 0) return;
  for (const { at, side } of plan.tails ?? []) {
    if (sweepAt(avalanche.since).out < 0.3) continue;
    const tip = tipAt(side, avalanche.since);
    for (const car of state.racers) {
      if (car.route || car.finished || car.out || car.y - car.road > TAIL.high) continue;
      const far = (((car.progress - at) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;
      if (Math.abs(far) > TAIL.thick + CAR || (car.offset - tip) * side < -1 || !knock(car, KEEPS, 1.2)) continue;
      const road = headingAt(car.progress);
      car.vx -= Math.sin(road) * PUSH * side; // to the left of the road when it comes from the right
      car.vz -= Math.cos(road) * PUSH * side;
      sound('tail', car);
    }
  }
}
