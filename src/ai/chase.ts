import { angleDelta, clamp } from '../core/math';
import { pace } from '../core/pace';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { edgesAt } from '../maps/curls';
import { headingAt, onRoute, routeCount, routeInfo } from '../maps/track';
import { speedOf } from '../vehicles/specs';
import { crateAhead } from '../weapons/pickups';

// Nobody should drive home alone. Two rivals of every race are hunters: they keep out of fights, take the free road and the inside of the bends
// and come after whoever leads. They never drive faster than their car can.
const HUNTERS = 2;
const AWAY = 45; // metres at the usual pace: this far in front somebody has got away
const LOOKS = 1.3; // seconds of road a hunter looks at before a bend

/** Draws the hunters of a race. In a hunt everybody needs hits, nobody has to be first. */
export function chooseHunters(): void {
  if (state.mode !== 'race' && state.mode !== 'knockout') return;
  const rivals = state.racers.filter((car) => !car.isPlayer);
  for (let i = 0; i < HUNTERS && rivals.length; i++) {
    const [car] = rivals.splice(Math.floor(Math.random() * rivals.length), 1);
    if (!car) continue;
    car.hunter = true;
    car.top *= state.rivals.chase / state.rivals.speed;
  }
}

// Where the seven like to be around a slow player, in metres at the usual pace: some a little in front of him, some a little behind. Drawn anew for every race.
const AROUND = [26, 15, 7, 0, -7, -14, -24] as const;
const FIRST_TIME = -9; // metres further back in the race that teaches: there he passes most of them
const SLOWS = 34; // metres in front of that place where a rival is as slow as it gets
const SWAY = 5; // metres that it changes its mind by, so nobody drives in formation
const PREY = 0.12; // they wait more where it is no race to the finish: in a hunt nobody should be without a target, and a beginner should not be the first who blows up
const usual = new WeakMap<Racer, number>(); // the top speed a rival has drawn for this race
const homes = new WeakMap<Racer, number>();

/** In the lowest leagues nobody leaves a slow player behind for good: whoever is in front of his place near him takes it easy. They only wait, nobody is ever faster than his car,
 *  so whoever drives well does not feel any of it, and whoever drives very badly still ends up behind. */
export function keepCompany(): void {
  const { player, rivals: { company, waits = 1 } } = state;
  if (waits === 1 || !player || player.finished) return;
  const least = state.mode === 'race' ? waits : waits - PREY;
  const rivals = state.racers.filter((car) => !car.isPlayer);
  if (!homes.has(rivals[0] as Racer)) rivals.map((car) => ({ car, key: Math.random() })).sort((a, b) => a.key - b.key).forEach(({ car }, i) => homes.set(car, AROUND[i] ?? 0));
  for (const car of rivals) {
    if (car.finished) continue;
    if (!usual.has(car)) usual.set(car, car.top);
    const home = (homes.get(car) ?? 0) + (company ? FIRST_TIME : 0) + SWAY * Math.sin(state.elapsed * 0.21 + car.lane);
    const ahead = (car.progress - player.progress) / pace.now - home;
    car.top = (usual.get(car) as number) * (1 - (1 - least) * clamp(ahead / SLOWS, 0, 1));
  }
}

const ESCAPE = [14, 34] as const; // metres at the usual pace that a player is ahead: from here on the others wake up, and here they give everything
const PACK = 3; // so many come after him, the nearest ones
const KEEN = 0.8; // how much of the inside of a bend they use then
/** A player who gets away is not left alone: the nearest rivals forget how good their league is and drive as fast as their car can, never faster. Close behind him they drive as usual again, so he has to be watchful but can win. */
export function comeAfter(): void {
  const { player, rivals: { company } } = state;
  const race = !!player && !player.finished && !company && (state.mode === 'race' || state.mode === 'knockout');
  const pack = race ? state.racers.filter((car) => !car.isPlayer && !car.finished).sort((a, b) => b.progress - a.progress) : [];
  const lead = player && pack[0] ? (player.progress - pack[0].progress) / pace.now : 0;
  const [from, to] = ESCAPE;
  pack.forEach((car, i) => {
    if (!usual.has(car)) usual.set(car, car.top);
    car.eager = lead > 0 && player && i < PACK ? clamp(((player.progress - car.progress) / pace.now - from) / (to - from), 0, 1) : 0;
    if (!car.eager) {
      if (lead > 0) car.top = usual.get(car) as number;
      return;
    }
    const [own, most] = [usual.get(car) as number, (speedOf(car.spec) / 5) * pace.now];
    car.top = own + Math.max(0, most - own) * car.eager;
  });
}

const REACH = 46; // metres at the usual pace
/** Where a rival who is after a player drives: with a loaded weapon he takes aim, without one he fetches a crate, otherwise he stays behind the next car, whose slipstream pulls the whole pack along. */
export function onHisHeels(car: Racer): number | null {
  const { player } = state;
  if (!car.eager || !player || car.route !== player.route) return null;
  const near = (other: Racer): boolean => other.progress - car.progress > 8 && other.progress - car.progress < REACH * pace.now;
  if (car.charges > 0 && near(player)) return player.offset;
  const crate = car.charges ? null : crateAhead(car, 6, REACH * pace.now);
  if (crate !== null) return crate;
  const next = state.racers.filter((other) => other !== car && other.route === car.route && near(other)).sort((a, b) => a.progress - b.progress)[0];
  return next ? next.offset : null;
}

/** Whoever leads by so much that nobody can hit it any more. */
export function runaway(): Racer | undefined {
  if (state.mode === 'hunt') return undefined;
  const [first, second] = standings().filter((car) => !car.finished);
  return first && second && first.progress - second.progress > AWAY * pace.now ? first : undefined;
}

/** The inside of the bend that comes, metres from the middle of the road; `strong` 0 on a straight to 1. */
export function inside(car: Racer): { line: number; strong: number } {
  const from = car.progress + 4;
  const bend = angleDelta(headingAt(from), headingAt(from + car.speed * LOOKS)); // positive to the left, where the offset is negative
  const [low, high] = edgesAt(car.progress + car.speed * 0.4);
  const strong = clamp(Math.abs(bend) / 0.5, 0, 1);
  return { line: (bend > 0 ? low + 3 : high - 3) * (state.rivals.cuts + Math.max(0, KEEN - state.rivals.cuts) * car.eager), strong };
}

/** The road with the fewest cars ahead. Two roads take the same time, so a hunter goes where nobody holds it up. */
export function freeRoad(car: Racer, fork: number): number {
  const until = routeInfo(fork).from + 260 * pace.now;
  const crowd = (route: number): number => state.racers.filter((other) => other !== car && !other.finished && other.progress > car.progress && other.progress - car.progress < 180 * pace.now
    && (other.route || (onRoute(Math.min(until, other.progress + 40), other.detour) ? other.detour : 0)) === route).length;
  const [main, aside] = [crowd(0), crowd(fork)];
  return main === aside ? (Math.random() < routeInfo(fork).lure && fork < routeCount() ? fork : 0) : aside < main ? fork : 0;
}
