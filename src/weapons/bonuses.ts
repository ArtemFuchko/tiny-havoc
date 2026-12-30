import { WALL_WAY, shapes } from '../maps/curls';
import { LEAP } from '../maps/forks';
import { ASIDE, CAPS, LANDS, TRUNK, onArc } from '../maps/jungle/tricks';
import { plan, routeInfo } from '../maps/track';
import { pace } from '../core/pace';

// Crates that wait on every stunt: a charge and a shield. Whoever comes first gets them, the others find nothing.
export interface Bonus { kind: 'charge' | 'shield'; metres: number; offset: number; route: number; high: number; late?: boolean } // `high` over the road; a `late` one comes with the avalanche
const GRAVITY = 32;
const USUAL = 44.4; // m/s, top speed of a usual car at the usual pace

/** Height of a car that has left a ramp, `far` metres behind its edge. */
function flight(far: number, lift: number, ramp: number): number {
  const v = USUAL * pace.now;
  return Math.max(0, lift + ((2 * lift) / ramp) * far - (GRAVITY * far ** 2) / (2 * v ** 2));
}

/** Loops and spirals with a road of their own, walls, and jumps that nobody has to take. */
export function bonusSpots(): Bonus[] {
  const spots: Bonus[] = [];
  for (const { route, from, to } of shapes()) if (route) {
    const at = (share: number): number => from + (to - from) * share;
    // Two loops side by side: the pink one is for attackers, the mint one for those who want to be safe.
    const { look } = plan.shortcuts[route - 1] ?? {};
    spots.push({ kind: look === 'mint' ? 'shield' : 'charge', metres: at(0.45), offset: 0, route, high: 0 }, { kind: look === 'pink' ? 'charge' : 'shield', metres: at(0.62), offset: 0, route, high: 0 });
  }
  for (const { from, to, side, cut } of plan.walls ?? []) if (cut === undefined) {
    const [middle, offset] = [(from + to) / 2, side * (routeInfo(0).half + WALL_WAY.reach * 0.5)];
    spots.push({ kind: 'charge', metres: middle - 14, offset, route: 0, high: 0 }, { kind: 'shield', metres: middle + 14, offset, route: 0, high: 0 });
  }
  for (const { at, gap, half, lift = 2.3, ramp = 15 } of plan.jumps) if (half) {
    const [first, second] = [gap * 0.55, gap + 9];
    spots.push({ kind: 'charge', metres: at + first, offset: 0, route: 0, high: flight(first, lift, ramp) }, { kind: 'shield', metres: at + second, offset: 0, route: 0, high: flight(second, lift, ramp) });
  }
  plan.shortcuts.forEach(({ kind, gap }, i) => {
    const { own, scale } = routeInfo(i + 1);
    const middle = (own.from + own.to) / 2;
    // Over the missing middle of a bridge, high up on both sides of a pipe, between the brushes of a wash.
    const put = (which: Bonus['kind'], far: number, offset = 0, high = 0): void => void spots.push({ kind: which, metres: middle + far * scale, offset, route: i + 1, high });
    if (gap) for (const [which, far] of [['charge', gap * 0.45], ['shield', gap + 8]] as const) put(which, far - gap / 2, 0, flight(far, LEAP.lift, LEAP.ramp));
    if (kind === 'pipe') [put('charge', -24, -19), put('shield', 24, 19)];
    if (kind === 'snake') [put('charge', -52), put('shield', 52)];
    if (kind === 'wash') [put('charge', -14), put('shield', 16)];
  });
  // In the air between the mushrooms and behind the elephant, on the back of the snake.
  const inFlight = (which: Bonus['kind'], at: number, side: number, from: number, to: number, far: number, speed: number, share: number): void =>
    void spots.push({ kind: which, metres: at + far * share, offset: side * ASIDE, route: 0, high: onArc(from, to, far, speed, share) });
  const [, second, third] = CAPS;
  for (const { at, side } of plan.hops ?? []) {
    inFlight('charge', at + second.far, side, second.high, third.high, third.far - second.far, USUAL * pace.now, 0.5);
    inFlight('shield', at + third.far, side, third.high, 0, LANDS - third.far, USUAL * pace.now, 0.45);
  }
  for (const { at, side } of plan.sneezes ?? []) for (const [kind, share] of [['charge', 0.4], ['shield', 0.62]] as const) inFlight(kind, at, side, TRUNK.high, 0, TRUNK.throws, USUAL * pace.now * 1.12, share);
  const { slide } = plan;
  if (slide) for (const [kind, far] of [['charge', 16], ['shield', 40]] as const) spots.push({ kind, metres: slide.at + far, offset: 0, route: 0, high: flight(far, slide.lift, slide.ramp), late: true });
  return spots;
}

/** Ways without a stunt get their share of the crates that are thrown at random. */
export function looseRoads(): { route: number; from: number; to: number }[] {
  return plan.shortcuts.flatMap(({ kind }, i) => {
    const { own } = routeInfo(i + 1);
    return ['lake', 'river', 'bridge', 'tunnel'].includes(kind) ? [{ route: i + 1, ...own }] : [];
  });
}
