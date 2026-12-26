import { angleDelta, clamp } from '../core/math';
import { pace } from '../core/pace';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { edgesAt } from '../maps/curls';
import { headingAt, onRoute, routeCount, routeInfo } from '../maps/track';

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
  return { line: (bend > 0 ? low + 3 : high - 3) * state.rivals.cuts, strong };
}

/** The road with the fewest cars ahead. Two roads take the same time, so a hunter goes where nobody holds it up. */
export function freeRoad(car: Racer, fork: number): number {
  const until = routeInfo(fork).from + 260 * pace.now;
  const crowd = (route: number): number => state.racers.filter((other) => other !== car && !other.finished && other.progress > car.progress && other.progress - car.progress < 180 * pace.now
    && (other.route || (onRoute(Math.min(until, other.progress + 40), other.detour) ? other.detour : 0)) === route).length;
  const [main, aside] = [crowd(0), crowd(fork)];
  return main === aside ? (Math.random() < routeInfo(fork).lure && fork < routeCount() ? fork : 0) : aside < main ? fork : 0;
}
