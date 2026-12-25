import type { Jump, TrackPlan } from '../maps/plan';
import { knotMetres } from '../maps/track';
import type { Grid } from './grid';
import { FAR, RADIUS, SIDE, lengthOf, nearestWall, rope, type Spot } from './line';
import { GAP, at, bridge, crossings, drape, groundUnder, heading, overlap, round, turning, widen, wrap, type Crossing, type Cut } from './profile';

// The drawn line becomes a track: heights from the things under it, ramps where it leaps, the start on its straightest piece.
export type Trouble = 'short' | 'long' | 'blocked' | 'bend' | 'close' | 'cross' | 'climb' | 'start';
/** What the player reads about it. */
export const TROUBLE: Record<Trouble, string> = {
  short: 'TOO SHORT. DRAW A BIGGER LOOP', long: 'TOO LONG. DRAW A SMALLER LOOP', blocked: 'NO ROOM FOR A ROAD HERE', bend: 'THIS BEND IS TOO SHARP',
  close: 'TOO CLOSE TO ITSELF', cross: 'THE ROAD HAS TO CROSS ITSELF STRAIGHTER', climb: 'NO ROOM TO CLIMB OVER THE ROAD', start: 'LEAVE A STRAIGHT PIECE FOR THE START',
};
export interface Problem { kind: Trouble; spots: Spot[] }
export interface Route { plan: TrackPlan; problems: Problem[]; path: Spot[] }

const SHORTEST = 420;
const LONGEST = 2600;
const RACE = 3600; // metres of a whole race, sets the number of laps
const knots = (metres: number): number => Math.round(metres / GAP);
const DROP = 3.8; // a lower step is a slope, a higher one a jump
const REACH = 28; // metres a car flies when it lands at the same height
const HANG = 0.5; // the road lies this much over a thing

/** Pieces of the road that have the same trouble, as spots to mark. */
function check(path: readonly Spot[], grid: Grid, crosses: readonly Crossing[]): Problem[] {
  const problems: Problem[] = [];
  const mark = (kind: Trouble, bad: (p: Spot, i: number) => boolean): void => {
    const spots = path.filter((p, i) => i % 3 === 0 && bad(p, i));
    if (spots.length) problems.push({ kind, spots });
  };
  mark('blocked', (p) => (nearestWall(grid, p, SIDE)?.far ?? SIDE) < SIDE - 4);
  mark('bend', (_, i) => {
    const [a, b] = [at(path, i - 7), at(path, i + 7)];
    return Math.hypot(b.x - a.x, b.z - a.z) < 2 * RADIUS * 0.7 * Math.sin((7 * GAP) / (RADIUS * 0.7));
  });
  mark('cross', (p) => crosses.some(({ a, sin }) => sin < 0.5 && Math.hypot(at(path, a).x - p.x, at(path, a).z - p.z) < 30));
  const [far, n] = [knots(FAR), path.length];
  mark('close', (p, i) => {
    for (let j = i + far; j < i + n - far; j += 3) {
      const q = at(path, j);
      if (Math.hypot(p.x - q.x, p.z - q.z) < 42 && Math.abs(Math.sin(heading(path, i) - heading(path, j))) < 0.5) return true;
    }
    return false;
  });
  const long = lengthOf(path);
  if (long < SHORTEST) problems.push({ kind: 'short', spots: [] });
  if (long > LONGEST) problems.push({ kind: 'long', spots: [] });
  return problems;
}

const STRAIGHT = 16; // degrees a road may turn around a jump
/** Where the road leaps: over thin things, over gaps between books and down from them. */
function findCuts(path: readonly Spot[], ground: readonly number[], hurdle: readonly number[], crosses: readonly Crossing[]): Cut[] {
  const n = path.length;
  const cuts: Cut[] = [];
  const apart = (i: number, j: number): number => Math.min(wrap(i - j, n), wrap(j - i, n));
  const fits = (from: number, to: number): boolean => turning(path, from - knots(26), to + knots(22)) < STRAIGHT
    && cuts.every((c) => apart(c.from, to) > knots(62) && apart(c.to, from) > knots(62))
    && crosses.every((c) => [c.a, c.b].every((k) => apart(k, from) > overlap(c) + knots(34) && apart(k, to) > overlap(c) + knots(26)));
  for (let i = 0; i < n; i++) {
    if (!hurdle[i] || at(hurdle, i - 1)) continue;
    let end = i;
    while (at(hurdle, end + 1) && end - i < n / 4) end++;
    const [from, to] = [i - knots(4), end + knots(5)];
    if ((to - from) * GAP <= REACH && Math.abs(at(ground, from) - at(ground, to)) < 0.5 && fits(from, to)) cuts.push({ from, to });
  }
  for (let i = 0; i < n; i++) {
    const [here, next] = [ground[i] as number, Math.max(at(ground, i + 1), at(ground, i + 2), at(ground, i + 3))];
    if (here - next < DROP || at(ground, i - knots(18)) < here - 1) continue;
    let rise = 1; // knots to the next thing of the same height
    while (rise < knots(60) && at(ground, i + rise) < here - 1.5) rise++;
    const between = rise * GAP <= REACH - 2;
    const to = i + (between ? Math.max(rise + 1, knots(12)) : knots(Math.min(31, 20 + (here - next) * 0.7)));
    if (fits(i, to)) cuts.push({ from: i, to });
  }
  return cuts;
}

/** Heights with all jumps that work out: a car must not land higher than it starts. */
function lay(need: readonly number[], wanted: readonly Cut[]): { y: number[]; cuts: Cut[] } {
  let cuts = [...wanted];
  for (;;) {
    const y = drape(need, cuts);
    const good = cuts.filter(({ from, to }) => at(y, to) <= at(y, from) + 0.6 && at(y, from) - at(y, to) < 19);
    if (good.length === cuts.length) return { y: round(y, cuts), cuts };
    cuts = good;
  }
}

/** The straightest and flattest place, with room for eight cars behind the line. */
function findStart(path: readonly Spot[], y: readonly number[], cuts: readonly Cut[], crosses: readonly Crossing[]): { start: number; turns: number } {
  const n = path.length;
  let best = { start: 0, turns: 90 };
  let least = Infinity;
  for (let i = 0; i < n; i += 4) {
    const near = (k: number, before: number, after: number): boolean => wrap(k - i, n) < knots(after) || wrap(i - k, n) < knots(before);
    if (cuts.some((c) => near(c.from, 50, 60) || near(c.to, 50, 60))) continue;
    const turns = turning(path, i - knots(32), i + knots(36));
    const cost = turns + Math.abs(at(y, i + knots(30)) - at(y, i - knots(30))) * 4 + at(y, i) * 0.4 + (crosses.some((c) => near(c.a, 40, 60) || near(c.b, 40, 60)) ? 60 : 0);
    if (cost < least) [least, best] = [cost, { start: i, turns }];
  }
  return best;
}

/** Points of the plan: closer together around jumps, because there the height changes at once. */
function layout(path: readonly Spot[], y: readonly number[], cuts: readonly Cut[]): { points: [number, number, number][]; edges: [from: number, to: number][] } {
  const n = path.length;
  const every = Math.max(7, Math.ceil(n / 105));
  const heights = new Map<number, number>();
  for (let i = 0; i < n - every / 2; i += every) if (!cuts.some((c) => i > c.from - 6 && i < c.to + 6)) heights.set(i, y[i] as number);
  for (const { from, to } of cuts) for (const [i, k] of [[from - 4, from], [from, from], [from + 1, from], [to - 1, to], [to, to], [to + 4, to]] as const) heights.set(i, at(y, k));
  const order = [...heights.keys()].sort((a, b) => a - b);
  const places = (v: number): number => Math.round(v * 100) / 100;
  return {
    points: order.map((i) => [places(at(path, i).x), places(at(path, i).z), places(heights.get(i) as number)]),
    edges: cuts.map(({ from, to }) => [order.indexOf(from), order.indexOf(to)]),
  };
}

/** `drawn` is what the finger left behind. `without` are places where nobody could make the jump in the test drive. */
export function makeRoute(drawn: readonly Spot[], grid: Grid, look: Pick<TrackPlan, 'name' | 'color'>, without: readonly Spot[] = []): Route {
  const path = rope(drawn, grid, GAP);
  const crosses = crossings(path);
  const problems = check(path, grid, crosses);
  const { ground, hurdle } = groundUnder(path, grid);
  const wide = widen(ground, 2);
  const tried = crosses.length > 5 ? null : findCuts(path, wide, hurdle, crosses).filter(({ from }) => without.every(({ x, z }) => Math.hypot(at(path, from).x - x, at(path, from).z - z) > 30));
  const leapt = (i: number): boolean => !!tried?.some((c) => wrap(i - c.from, path.length) <= c.to - c.from);
  const need = wide.map((g, i) => Math.max(g ? g + HANG : 0, hurdle[i] && !leapt(i) ? (hurdle[i] as number) + g + HANG : 0));
  const over = tried && bridge(need, crosses);
  if (!over) problems.push({ kind: 'climb', spots: crosses.map(({ a }) => at(path, a)) });
  const { y, cuts } = lay(over ?? need, tried ?? []);
  const { start, turns } = findStart(path, y, cuts, crosses);
  if (turns > 30) problems.push({ kind: 'start', spots: [] });
  const n = path.length;
  const turn = <T>(row: readonly T[]): T[] => [...row.slice(start), ...row.slice(0, start)];
  const { points, edges } = layout(turn(path), turn(y), cuts.map(({ from, to }) => ({ from: wrap(from - start, n), to: wrap(from - start, n) + to - from })));
  const metres = knotMetres(points);
  const jumps = edges.map(([from, to]): Jump => ({ at: Math.round((metres[from] as number) * 10) / 10, gap: Math.round(((metres[to] as number) - (metres[from] as number)) * 10) / 10, ramp: 17, lift: 2.8 })).sort((a, b) => a.at - b.at);
  const laps = Math.min(5, Math.max(2, Math.round(RACE / lengthOf(path))));
  return { path, problems, plan: { ...look, laps, theme: 'desk', dirt: 'ink', layout: points, jumps, shortcuts: [] } };
}
