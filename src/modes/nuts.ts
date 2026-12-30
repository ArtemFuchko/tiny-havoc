import { sound } from '../audio/sounds';
import { pace } from '../core/pace';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { splash } from '../core/wet';
import { NUT, nutAt, nutsIn } from '../maps/jungle/tricks';
import { TRACK_LENGTH, plan } from '../maps/track';
import { isComet } from '../weapons/abilities';
import { knock } from '../weapons/damage';
import { flying } from '../weapons/projectiles';

// Coconuts as tall as three cars roll along the road. Whoever runs into one rolls on inside its shell for a moment; whoever shoots one leaves two halves on the road for those behind.
const SHELL = 2.2; // seconds inside
const KEEPS = 0.45; // share of the speed
const CAR = { long: 1.8, wide: 1.1 };
const HALVES = { left: 2.8, apart: 3, reach: 2.4 }; // seconds they lie there, metres to both sides, how near is too near

/** A coconut that has burst: on which trip out of the bushes, how long ago, where; `shot` ones leave halves on the road. */
export interface Crack { trip: number; since: number; metres: number; offset: number; shot: boolean }
export const cracks = new Map<string, Crack>();
export const nutKey = (part: number, i: number): string => `${part}:${i}`;
export const resetNuts = (): void => cracks.clear();

const gap = (car: { progress: number }, metres: number): number => (((metres - car.progress) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;

function burst(key: string, at: { metres: number; offset: number; trip: number }, shot: boolean, place: { x: number; z: number }): void {
  cracks.set(key, { ...at, since: 0, shot });
  sound('coconut', place);
}

/** Into the shell; a burning nose, a ram and a shield break through. */
function runInto(car: Racer): void {
  if (car.ram > 0 || isComet(car) || !knock(car, KEEPS, SHELL + 0.5)) return;
  car.nut = SHELL;
  if (car.isPlayer) splash('snow', 2, 0.7); // its milk
}

export function updateNuts(dt: number): void {
  for (const crack of cracks.values()) crack.since += dt;
  plan.coconuts?.forEach((part, p) => {
    for (let i = 0; i < nutsIn(part); i++) {
      const nut = nutAt(part, i, state.elapsed, pace.now);
      const key = nutKey(p, i);
      const crack = cracks.get(key);
      if (crack && crack.trip !== nut.trip) cracks.delete(key);
      else if (crack) {
        if (!crack.shot || crack.since > HALVES.left || crack.since < 0.25) continue;
        const car = state.racers.find((it) => !it.route && !it.out && it.y - it.road < 1.5 && Math.abs(gap(it, crack.metres)) < HALVES.reach + CAR.long && Math.abs(Math.abs(it.offset - crack.offset) - HALVES.apart) < HALVES.reach);
        if (car && car.immune <= 0) runInto(car);
        continue;
      }
      const shot = flying().find((it) => it.life > 0 && it.kind !== 'mine' && it.kind !== 'swap' && !it.route && Math.abs(gap(it, nut.metres)) < NUT.size + 1 && Math.abs(it.offset - nut.offset) < NUT.size + 0.6 && it.age > 0.05);
      if (shot && !shot.target) {
        shot.life = 0;
        burst(key, nut, true, shot);
        continue;
      }
      const car = state.racers.find((it) => !it.route && !it.out && !it.finished && it.y - it.road < NUT.size * 1.7 && Math.abs(gap(it, nut.metres)) < NUT.size * 0.8 + CAR.long && Math.abs(it.offset - nut.offset) < NUT.size * 0.85 + CAR.wide);
      if (!car || (car.immune > 0 && car.ram <= 0)) continue;
      runInto(car);
      burst(key, nut, false, car);
    }
  });
}
