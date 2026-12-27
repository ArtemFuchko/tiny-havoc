import { awayFrom, type Field, type Point } from './contour';
import type { Box } from './zones';

// What a player draws on the ground of a plot: surfaces in cells of half a metre, and rows of hedges, tyres or posts. Pure data, metres from the middle of the plot as it was in the beginning.
export const CELL = 0.5;
export const FROM = { x: -9, z: -8 } as const; // the first corner of the largest yard
export const [WIDE, DEEP] = [88, 80]; // cells
export const WATER = 9; // the number of water in every world; 0 is the bare lawn, 1 the stones of the way of the car

export const blank = (): Uint8Array => new Uint8Array(WIDE * DEEP);
/** Runs of the same number: the number, then how long in letters and digits. */
export function pack(cells: Uint8Array): string {
  let text = '';
  for (let i = 0; i < cells.length;) {
    let end = i;
    while (end < cells.length && cells[end] === cells[i]) end++;
    text += `${cells[i]}${(end - i).toString(36)}.`;
    i = end;
  }
  return text;
}
export function unpack(text: string | undefined): Uint8Array {
  const cells = blank();
  let at = 0;
  for (const run of (text ?? '').split('.')) {
    if (!run) continue;
    const long = parseInt(run.slice(1), 36) || 0;
    cells.fill(Number(run[0]) || 0, at, at + long);
    at += long;
  }
  return cells;
}

const cellAt = (cells: Uint8Array, i: number, k: number): number => (i < 0 || k < 0 || i >= WIDE || k >= DEEP ? 0 : cells[k * WIDE + i] as number);
export const soilAt = (cells: Uint8Array, x: number, z: number): number => cellAt(cells, Math.floor((x - FROM.x) / CELL), Math.floor((z - FROM.z) / CELL));
/** Whether there is water under a part of the ground; its very edge does not count. */
export function isWet(cells: Uint8Array, [left, right, back, front]: Box): boolean {
  for (let z = back + 0.2; z < front - 0.05; z += CELL) for (let x = left + 0.2; x < right - 0.05; x += CELL) if (soilAt(cells, x, z) === WATER) return true;
  return false;
}

/** The ground under a line gets a new surface. `free` tells where that is possible. Returns new cells, or nothing when none has changed. */
export function drawSoil(cells: Uint8Array, line: readonly Point[], half: number, soil: number, free: (x: number, z: number) => boolean): Uint8Array | null {
  const next = cells.slice();
  const points = line.length > 1 ? line : [line[0], line[0]].filter((p): p is Point => !!p);
  let changed = false;
  for (let k = 0; k < DEEP; k++) for (let i = 0; i < WIDE; i++) {
    const [x, z] = [FROM.x + (i + 0.5) * CELL, FROM.z + (k + 0.5) * CELL];
    if (next[k * WIDE + i] === soil || awayFrom(points, x, z) > half || !free(x, z)) continue;
    next[k * WIDE + i] = soil;
    changed = true;
  }
  return changed ? next : null;
}

const SOFT = [1, 2, 1] as const;
/** The field of one surface for `surfaceOf`, with soft corners. `outside` turns it around: everything but this surface. */
export function fieldOf(cells: Uint8Array, soil: number, outside = false): Field {
  const row = WIDE + 1;
  const [rough, at] = [new Float32Array(row * (DEEP + 1)), new Float32Array(row * (DEEP + 1))];
  const is = (i: number, k: number): number => (cellAt(cells, Math.max(0, Math.min(WIDE - 1, i)), Math.max(0, Math.min(DEEP - 1, k))) === soil ? 1 : 0);
  for (let k = 0; k <= DEEP; k++) for (let i = 0; i <= WIDE; i++) rough[k * row + i] = (is(i - 1, k - 1) + is(i, k - 1) + is(i - 1, k) + is(i, k)) / 4;
  for (let k = 0; k <= DEEP; k++) for (let i = 0; i <= WIDE; i++) {
    let sum = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const [x, z] = [Math.max(0, Math.min(WIDE, i + a)), Math.max(0, Math.min(DEEP, k + b))];
      sum += (rough[z * row + x] as number) * (SOFT[a + 1] as number) * (SOFT[b + 1] as number);
    }
    at[k * row + i] = (0.5 - sum / 16) * (outside ? -1 : 1) + 1e-4;
  }
  return { x: FROM.x, z: FROM.z, cell: CELL, wide: WIDE, deep: DEEP, at };
}

// ---------- what a finger has drawn becomes a good line ----------
const LOOSE = 0.55; // metres that a finger may tremble
const STRAIGHT = 0.21; // radians: nearly along an axis is along it
const BEND = 3; // metres of a corner, at most
function corners(points: readonly Point[]): Point[] {
  const [first, last] = [points[0], points[points.length - 1]] as [Point, Point];
  let [far, at] = [0, 0];
  points.forEach((p, i) => {
    const away = awayFrom([first, last], p.x, p.z);
    if (away > far) [far, at] = [away, i];
  });
  if (far < LOOSE) return [first, last];
  return [...corners(points.slice(0, at + 1)).slice(0, -1), ...corners(points.slice(at))];
}
/** Straight parts, soft bends. */
export function tidyLine(drawn: readonly Point[]): Point[] {
  if (drawn.length < 2) return [...drawn];
  const line = corners(drawn).map((p) => ({ ...p }));
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]] as [Point, Point];
    const [dx, dz] = [Math.abs(b.x - a.x), Math.abs(b.z - a.z)];
    if (Math.hypot(dx, dz) < 3) continue; // a short piece of a bend
    if (Math.atan2(dz, dx) < STRAIGHT) b.z = a.z;
    else if (Math.atan2(dx, dz) < STRAIGHT) b.x = a.x;
  }
  const out: Point[] = [line[0] as Point];
  for (let i = 1; i + 1 < line.length; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]] as [Point, Point, Point];
    const [before, after] = [Math.hypot(b.x - a.x, b.z - a.z), Math.hypot(c.x - b.x, c.z - b.z)];
    if (before < 0.01 || after < 0.01) continue;
    const bend = Math.min(BEND, before / 2, after / 2);
    for (let s = 0; s <= 6; s++) {
      const t = s / 6;
      const [p, q] = [{ x: b.x + ((a.x - b.x) / before) * bend, z: b.z + ((a.z - b.z) / before) * bend }, { x: b.x + ((c.x - b.x) / after) * bend, z: b.z + ((c.z - b.z) / after) * bend }];
      out.push({ x: (1 - t) ** 2 * p.x + 2 * t * (1 - t) * b.x + t * t * q.x, z: (1 - t) ** 2 * p.z + 2 * t * (1 - t) * b.z + t * t * q.z });
    }
  }
  return [...out, line[line.length - 1] as Point];
}

// ---------- rows ----------
/** One metre of a hedge, a tyre, a post: `kind` counts in the list of its world, `turn` in degrees. */
export interface Link { kind: number; x: number; z: number; turn: number }
const TURNS = 64;
export const packLinks = (links: readonly Link[]): number[] => links.flatMap(({ kind, x, z, turn }) => [kind, Math.round(x * 8), Math.round(z * 8), Math.round((((turn % 360) + 360) % 360 / 360) * TURNS) % TURNS]);
export const unpackLinks = (list: readonly number[] = []): Link[] =>
  Array.from({ length: Math.floor(list.length / 4) }, (_, i) => ({ kind: list[i * 4] ?? 0, x: (list[i * 4 + 1] ?? 0) / 8, z: (list[i * 4 + 2] ?? 0) / 8, turn: ((list[i * 4 + 3] ?? 0) / TURNS) * 360 }));
/** Puts links along a line, `step` metres from each other. Turn 0 lies along x. */
export function linksAlong(line: readonly Point[], kind: number, step: number): Link[] {
  const long = line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - (line[i] as Point).x, p.z - (line[i] as Point).z), 0);
  const count = Math.max(1, Math.round(long / step));
  const links: Link[] = [];
  let before = 0;
  for (let i = 0, n = 0; i + 1 < line.length && n < count; i++) {
    const [a, b] = [line[i], line[i + 1]] as [Point, Point];
    const far = Math.hypot(b.x - a.x, b.z - a.z);
    for (; n < count && ((n + 0.5) / count) * long <= before + far; n++) {
      const t = far ? (((n + 0.5) / count) * long - before) / far : 0;
      links.push({ kind, x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, turn: (-Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI });
    }
    before += far;
  }
  return links;
}
