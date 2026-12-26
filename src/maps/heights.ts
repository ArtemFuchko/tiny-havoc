import type { Jump } from './plan';

const RAMP = 15;
const LIFT = 2.3;

export interface Height { y: number; slope: number; solid: boolean }

/** Smooth heights through the points of a layout (`knots`: metres along the road, height), with ramps and holes on top. */
export function heightLine(knots: readonly (readonly [number, number])[], length: number, closed: boolean, jumps: readonly Jump[]): (metres: number) => Height {
  const n = knots.length;
  const knot = (i: number): readonly [number, number] => {
    if (!closed) return knots[Math.min(n - 1, Math.max(0, i))] as readonly [number, number];
    const [s, y] = knots[((i % n) + n) % n] as readonly [number, number];
    return [s + Math.floor(i / n) * length, y];
  };
  const tilt = (i: number): number => {
    const [s0, y0] = knot(i - 1);
    const [s1, y1] = knot(i + 1);
    return s1 > s0 ? (y1 - y0) / (s1 - s0) : 0;
  };
  /** Cubic curve between two knots: no sudden breaks in the road. */
  const base = (s: number): number => {
    let i = 0;
    while (i < n - (closed ? 1 : 2) && knot(i + 1)[0] <= s) i++;
    const [s0, y0] = knot(i);
    const [s1, y1] = knot(i + 1);
    const span = s1 - s0 || 1;
    const t = Math.min(1, Math.max(0, (s - s0) / span));
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * span * tilt(i) + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * span * tilt(i + 1);
  };
  const whole = (s: number): number => {
    const ramp = jumps.find((j) => s > j.at - (j.ramp ?? RAMP) && s <= j.at);
    return base(s) + (ramp ? (ramp.lift ?? LIFT) * ((s - ramp.at) / (ramp.ramp ?? RAMP) + 1) ** 2 : 0);
  };
  return (s) => ({ y: whole(s), slope: (whole(s) - whole(s - 0.5)) / 0.5, solid: !jumps.some((j) => s > j.at && s < j.at + j.gap) });
}

/** What a jump in the middle of the road adds at this place: beside it the road goes on as if there was nothing. */
export function humpAt(jumps: readonly Jump[], metres: number, offset: number): { up: number; steep: number; hole: boolean } {
  for (const { at, gap, ramp = RAMP, lift = LIFT, half } of jumps) {
    if (!half || Math.abs(offset) > half || metres <= at - ramp || metres >= at + gap) continue;
    if (metres > at) return { up: 0, steep: 0, hole: true };
    const share = (metres - at) / ramp + 1;
    return { up: lift * share ** 2, steep: (2 * lift * share) / ramp, hole: false };
  }
  return { up: 0, steep: 0, hole: false };
}
