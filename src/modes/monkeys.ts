import { sound } from '../audio/sounds';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { t } from '../i18n';
import { MONKEY, monkeyAt } from '../maps/jungle/tricks';
import { TRACK_LENGTH, plan, pointAt } from '../maps/track';
import { tossCrate } from '../weapons/pickups';

// A monkey over the road takes a charge from whoever drives under its hand and throws it far ahead: whoever is there first gets it. The last car keeps what it has, and so does one with a shield.
const LONG = 2.6; // metres before and behind its hand
const TALL = 4; // a car that flies higher is not reached
const DANCES = 2.8; // seconds its little brother stays on the roof
const SPREAD = 13; // metres to both sides of the middle where the crate lands

/** Seconds since every monkey has stolen something. */
export let grabs: number[] = [];
export const resetMonkeys = (): void => void (grabs = (plan.tolls ?? []).map(() => 99));

function steal(car: Racer, i: number, at: number, offset: number): void {
  car.charges--;
  car.monkey = DANCES;
  grabs[i] = 0;
  const p = pointAt(at);
  const from = { x: p.x - p.tz * offset, y: p.y + MONKEY.high, z: p.z + p.tx * offset };
  const hunt = state.mode === 'hunt'; // no golden crates there, the monkey keeps it
  if (!hunt) tossCrate(i, from, at + MONKEY.throws, (Math.random() * 2 - 1) * SPREAD, MONKEY.flies);
  sound('monkey', from);
  if (car.isPlayer) state.news = t(hunt ? 'The monkey took a charge!' : 'The monkey took a charge! It lies ahead.');
}

export function updateMonkeys(dt: number): void {
  if (!plan.tolls?.length) return;
  const last = standings().at(-1);
  plan.tolls.forEach((toll, i) => {
    grabs[i] = (grabs[i] ?? 99) + dt;
    if (grabs[i] as number < MONKEY.rests || state.mode === 'ghost') return;
    const hand = monkeyAt(toll, state.elapsed);
    const car = state.racers.find((it) => {
      const far = (((it.progress - toll.at) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;
      return it.charges > 0 && it !== last && !it.route && !it.finished && !it.out && it.stun <= 0 && it.shield <= 0 && Math.abs(far) < LONG && Math.abs(it.offset - hand) < MONKEY.reach && it.y - it.road < TALL;
    });
    if (car) steal(car, i, toll.at, hand);
  });
}
