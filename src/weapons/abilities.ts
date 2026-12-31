import { sound } from '../audio/sounds';
import { sparkle } from '../core/fx';
import { pace } from '../core/pace';
import { flashSwap, slowDown } from '../core/screen';
import { foremost, state } from '../core/state';
import type { Racer } from '../core/types';
import { t } from '../i18n';
import { above } from '../maps/stunts';
import { RACE, apart } from '../maps/track';
import { HUNT_SUPER } from '../modes/modes';
import type { ActionId, SuperId } from '../vehicles/specs';
import { blocks, hit, spin } from './damage';
import { spillOil } from './hazards';
import { homingRange, shootHoming, shootStraight, throwMine } from './projectiles';
import { callStrike } from './strike';

export const MAX_CHARGES = 3;
export const COOLDOWN = 0.45; // seconds between two shots
const SUPER_TIME = 35; // seconds to fill the meter for the leader
const LAST_PLACE_BONUS = 0.4; // the last car fills it this much faster
const TURBO_TIME = 1.5;
const HARPOON = { reach: 170, least: 18, pull: 1.8, more: 0.006 }; // metres at the usual pace, metres, seconds, and more of them for every metre of rope
const RAM_TIME = 3;
const COMET = { long: 6.5, wide: 2.8, more: 0.9, shove: 20 }; // metres in front of the car and to its sides, seconds after a hit, m/s
const THROW = 42; // sideways speed of a car caught by the plough, m/s
const CHASE_LOAD = 7; // seconds of a chase for one charge
const CONFUSE_TIME = 2;
const CORNER_TIME = 3; // seconds of clean cornering for one Drifter charge
const SWAP_BAN = 100; // metres before the finish

/** Its rope is long: whoever drives ahead alone is not safe from it. */
export const harpoonRange = (): number => HARPOON.reach * pace.now;
const gap = (from: Racer, to: Racer): number => to.progress - from.progress;
const left = (car: Racer): number => (state.mode === 'race' ? RACE - car.progress : Infinity);

const ahead = (car: Racer, range: number): Racer[] => state.racers.filter((r) => r !== car && !r.finished && gap(car, r) > 0 && gap(car, r) < range).sort((a, b) => gap(car, a) - gap(car, b));
/** Closest rival in front within `range` metres whom a shot can follow along the road: not somebody on another road beside this one. */
export const nearestAhead = (car: Racer, range: number): Racer | undefined => ahead(car, range).find((r) => !apart(car, r));
/** ... no matter where he drives. */
export const anybodyAhead = (car: Racer): Racer | undefined => ahead(car, Infinity)[0];
/** The harpoon needs some rope to pull at, so it flies over whoever is right in front, if there is somebody behind him. */
export function harpoonTarget(car: Racer, range = harpoonRange()): Racer | undefined {
  const all = ahead(car, range).filter((r) => !apart(car, r));
  return all.find((r) => gap(car, r) > HARPOON.least) ?? all[0];
}

const FOLLOWS = 62; // metres at the usual pace: so near somebody behind is worth a shot
/** With nobody in front the shot flies back at whoever follows, so a leader has something to do as well. */
export const shootsBack = (car: Racer): boolean => !nearestAhead(car, homingRange()) && state.racers.some((r) => r !== car && !r.finished && gap(car, r) < -4 && gap(car, r) > -FOLLOWS * pace.now);
/** The next press sends one back: the button and a tip say so. A turbo and a mine are no shots. */
export const aimsBack = (car: Racer): boolean => car.charges > 0 && car.spec.action !== 'turbo' && car.spec.action !== 'mine' && state.mode !== 'ghost' && shootsBack(car);

function straight(car: Racer, kind: 'plasma' | 'spikes' | 'tyre' | 'ball'): boolean {
  shootStraight(car, kind, 0, shootsBack(car));
  sound(kind, car);
  return true;
}

function homing(car: Racer, kind: 'heart' | 'rocket'): boolean {
  const target = nearestAhead(car, homingRange());
  if (target) shootHoming(car, kind, target);
  else shootStraight(car, kind, 0, shootsBack(car));
  sound(kind, car);
  return true;
}

const ACTIONS: Record<ActionId, (car: Racer) => boolean> = {
  turbo(car) {
    car.turbo = TURBO_TIME;
    sound('turbo', car);
    return true;
  },
  plasma: (car) => straight(car, 'plasma'),
  spikes: (car) => straight(car, 'spikes'),
  tyre: (car) => straight(car, 'tyre'),
  ball: (car) => straight(car, 'ball'),
  heart: (car) => homing(car, 'heart'),
  rocket: (car) => homing(car, 'rocket'),
  mine(car) {
    throwMine(car);
    sound('mine', car);
    return true;
  },
};

/** Two cars trade everything about where they are and how they move. */
function swapPlaces(target: Racer, owner: Racer): void {
  if (owner.finished || owner.stun > 0 || target.stun > 0 || target.ram > 0 || gap(owner, target) <= 0 || blocks(target)) return;
  const place = ({ x, y, z, heading, vx, vy, vz, speed, sample, route, road, slope, air, offset, progress, line, detour }: Racer): Partial<Racer> =>
    ({ x, y, z, heading, vx, vy, vz, speed, sample, route, road, slope, air, offset, progress, line, detour });
  owner.hits++;
  const mine = place(owner);
  Object.assign(owner, place(target), { immune: Math.max(owner.immune, 0.6) });
  Object.assign(target, mine);
  for (const car of [owner, target]) sparkle(above(car, 1.2), '#c06bff');
  if (owner.isPlayer || target.isPlayer) flashSwap();
  sound('swap', owner);
  if (target.isPlayer) sound('swap');
}

/** Each super returns false when it cannot be used now; the meter is kept then. */
const SUPERS: Record<SuperId, (car: Racer) => boolean> = {
  oil(car) {
    spillOil(car);
    sound('oil', car);
    return true;
  },
  swap(car) {
    const target = anybodyAhead(car);
    if (!target || target.finished || left(target) < SWAP_BAN || left(car) < SWAP_BAN) return false;
    const distance = gap(car, target);
    const time = Math.min(3, Math.max(0.6, distance / 130));
    shootHoming(car, 'swap', target, swapPlaces, distance / time + Math.max(0, target.speed));
    return true;
  },
  harpoon(car) {
    const target = harpoonTarget(car);
    if (!target) {
      if (car.isPlayer) state.news = t('Nobody ahead on your road');
      return false;
    }
    shootHoming(car, 'harpoon', target, (caught, owner) => {
      if (caught.immune > 0 || caught.ram > 0 || blocks(caught)) return;
      caught.speed *= 0.35;
      caught.turbo = 0;
      caught.jolt = 0.8;
      caught.immune = 0.7;
      owner.pulled = HARPOON.pull + gap(owner, caught) * HARPOON.more;
      owner.hits++;
    });
    sound('harpoon', car);
    return true;
  },
  carousel(car) {
    for (let i = 0; i < 8; i++) shootStraight(car, 'tyre', (i / 8) * Math.PI * 2 || 0.001);
    sound('whirl', car);
    return true;
  },
  hearts(car) {
    const near = state.racers.filter((r) => r !== car && !r.finished && r.stun <= 0 && Math.abs(gap(car, r)) < 70 * pace.now).sort((a, b) => Math.abs(gap(car, a)) - Math.abs(gap(car, b))).slice(0, 3);
    if (!near.length) return false;
    for (const r of near) {
      if (r.ram > 0 || blocks(r)) continue;
      r.confused = CONFUSE_TIME;
      if (r.isPlayer) state.news = t('Left and right are swapped!');
      sparkle(above(r, 1.6), '#ff5fa8');
    }
    sound('charm', car);
    return true;
  },
  broadside(car) {
    for (const turn of [-0.14, 0.001, 0.14, 1.3, 1.7, -1.3, -1.7]) shootStraight(car, 'ball', turn);
    sound('volley', car);
    return true;
  },
  airstrike(car) {
    const target = foremost(car);
    if (!target) return false;
    callStrike(car, target);
    sound('raid');
    return true;
  },
  ram(car) {
    car.ram = RAM_TIME;
    car.confused = 0;
    sound('ram', car);
    return true;
  },
};

export function useAction(car: Racer): void {
  if (state.mode === 'ghost' || car.charges <= 0 || car.cooldown > 0 || car.stun > 0 || !ACTIONS[car.spec.action](car)) return;
  car.charges--;
  car.cooldown = COOLDOWN;
  if (car.isPlayer && car.spec.action !== 'turbo') slowDown(car.spec.action === 'mine' ? 'mine' : 'shot');
}

export function useSuper(car: Racer): void {
  if (state.mode === 'ghost' || car.superMeter < 1 || car.stun > 0 || !SUPERS[car.spec.super](car)) return;
  car.superMeter = 0;
  if (car.isPlayer) {
    state.deeds.supers++;
    slowDown('super');
  }
  sound('super', car);
}

/** The plough is a wedge: whoever it catches flies off to the side it was on. */
function plough(tank: Racer, victim: Racer): void {
  if (!spin(victim, tank)) return;
  shove(tank, victim, THROW);
  victim.jolt = 0.9;
}
/** Out of the way, to the side it was on. */
function shove(car: Racer, victim: Racer, power: number): void {
  const [rx, rz] = [Math.sin(car.heading), Math.cos(car.heading)]; // to the right of the car
  const side = (victim.x - car.x) * rx + (victim.z - car.z) * rz < 0 ? -1 : 1;
  victim.vx += rx * side * power;
  victim.vz += rz * side * power;
}

/** A charging Tank throws everybody it touches. */
export function ramContact(a: Racer, b: Racer): void {
  if (a.isPlayer || b.isPlayer) sound('bump');
  if (a.ram > 0 && b.ram <= 0) plough(a, b);
  if (b.ram > 0 && a.ram <= 0) plough(b, a);
}

/** Speedster has nothing to shoot with: its nose burns while the turbo lasts, and every hit keeps the fire going. */
export const isComet = (car: Racer): boolean => car.turbo > 0 && car.spec.action === 'turbo';
function burn(car: Racer): void {
  const victim = state.racers.find((r) => r !== car && !r.finished && !apart(car, r) && gap(car, r) > -1 && gap(car, r) < COMET.long && Math.abs(r.offset - car.offset) < COMET.wide && Math.abs(r.y - car.y) < 2);
  if (!victim || !hit(victim, car)) return;
  car.turbo = Math.max(car.turbo, COMET.more);
  shove(car, victim, COMET.shove);
}

const TIMERS = ['turbo', 'ram', 'pulled', 'stun', 'jolt', 'immune', 'shield', 'confused', 'flat', 'monkey', 'nut', 'cooldown'] as const;

export function updateAbilities(car: Racer, place: number, dt: number): void {
  for (const timer of TIMERS) car[timer] = Math.max(0, car[timer] - dt);
  if (isComet(car)) burn(car);
  const before = car.superMeter;
  const faster = state.mode === 'hunt' ? HUNT_SUPER[car.spec.super] : 1;
  car.superMeter = Math.min(1, before + ((dt * faster) / SUPER_TIME) * (1 + (LAST_PLACE_BONUS * place) / Math.max(1, state.racers.length - 1)));
  if (car.isPlayer && before < 1 && car.superMeter === 1) sound('ready');
  if (car.eager && !car.charges && (car.load += dt / CHASE_LOAD) >= 1) [car.load, car.charges] = [0, 1]; // whoever comes after a player who gets away does not come with empty hands
  if (car.spec.action !== 'tyre' || car.charges >= MAX_CHARGES) return;
  if (Math.abs(car.steer) > 0.35 && car.speed > 28 && car.stun <= 0) car.corner += dt / CORNER_TIME;
  if (car.corner < 1) return;
  car.corner = 0;
  car.charges++;
  if (car.isPlayer) sound('crate');
}
