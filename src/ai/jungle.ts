import { clamp } from '../core/math';
import { pace } from '../core/pace';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { ASIDE, CAPS, MONKEY, NUT, TAIL, monkeyAt, nutAt, nutsIn, sweepAt, tipAt } from '../maps/jungle/tricks';
import { avalanche } from '../maps/slide';
import { TRACK_LENGTH, plan } from '../maps/track';
import { cracks, nutKey } from '../modes/nuts';

// What rivals make of the tricks of the jungle: some like to fly, and they steer around whatever they notice in time.
const FLYERS = 0.4; // share of them, roughly
const SEES = 1.5; // seconds
const RUN_UP = 2.2; // seconds before a mushroom or the elephant in which a flyer goes to its side

const ahead = (car: Racer, metres: number): number => (((metres - car.progress) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;
type Notices = (car: Racer, x: number) => boolean;

/** The middle of the mushrooms or of the trunk, for those who like it. */
export function ontoTrick(car: Racer): number | null {
  for (const [list, long] of [[plan.hops, CAPS[2].far + 8], [plan.sneezes, 0]] as const) for (const { at, side } of list ?? []) {
    const far = ahead(car, at);
    if (car.route || far < -long || far > RUN_UP * car.top || Math.abs(Math.sin(car.lane * 91.7 + car.top * 13 + at)) > FLYERS) continue;
    return side * ASIDE;
  }
  return null;
}

function besideNuts(car: Racer, notices: Notices): number | null {
  for (const [p, part] of (plan.coconuts ?? []).entries()) {
    if (ahead(car, part.to) < 0 || ahead(car, part.from) > SEES * car.top) continue;
    for (let i = 0; i < nutsIn(part); i++) {
      if (cracks.has(nutKey(p, i))) continue;
      const now = nutAt(part, i, state.elapsed, pace.now);
      const far = ahead(car, now.metres);
      const closing = Math.max(12, car.speed - NUT.fast * pace.now);
      if (far < -2 || far > SEES * closing || !notices(car, i * 7.3 + now.trip * 31 + p)) continue;
      const there = nutAt(part, i, state.elapsed + Math.max(0, far) / closing, pace.now).offset;
      if (Math.abs(car.line - there) > NUT.size + 2.6) continue;
      return there + (there > 0 ? -1 : 1) * (NUT.size + 4);
    }
  }
  return null;
}

function besideMonkey(car: Racer, notices: Notices): number | null {
  if (!car.charges) return null;
  for (const [i, toll] of (plan.tolls ?? []).entries()) {
    const far = ahead(car, toll.at);
    if (car.route || far < 0 || far > SEES * car.top || !notices(car, toll.at + i)) continue;
    const hand = monkeyAt(toll, state.elapsed + far / Math.max(20, car.speed));
    if (Math.abs(car.line - hand) < MONKEY.reach + 1) return hand - toll.side * (MONKEY.reach + 3);
  }
  return null;
}

function besideTail(car: Racer, notices: Notices): number | null {
  if (avalanche.since < 0) return null;
  for (const { at, side } of plan.tails ?? []) {
    const far = ahead(car, at);
    if (car.route || far < -TAIL.thick || far > SEES * car.top || !notices(car, at + Math.floor(car.progress / TRACK_LENGTH))) continue;
    const when = avalanche.since + far / Math.max(20, car.speed);
    if (sweepAt(when).out < 0.25) continue;
    const tip = tipAt(side, when);
    if ((car.line - tip) * side > -3) return clamp(tip - side * 4, -15, 15);
  }
  return null;
}

/** Where to go to miss a coconut, the hand of a monkey or the tail of the snake. */
export const besideTricks = (car: Racer, notices: Notices): number | null =>
  plan.theme === 'jungle' ? besideNuts(car, notices) ?? besideMonkey(car, notices) ?? besideTail(car, notices) : null;
