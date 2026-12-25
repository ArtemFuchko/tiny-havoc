import { CELL } from './catalog';
import { goAround, tooNarrow } from './detour';
import { COLUMNS, DESK, ROWS, cellAt, type Grid } from './grid';

// From a shaky line drawn with a finger to a road that a car can follow: a stiff rope that is pushed away from everything in its way.
export interface Spot { x: number; z: number }
export const RADIUS = 52; // metres, the sharpest bend
export const SIDE = 22.5; // metres from the middle of the road to the nearest wall
const APART = 49; // metres between two parts of the same road that run side by side
export const FAR = 150; // metres along the road after which another part counts as another road
const STEP = 8; // metres between the knots of the rope
const ROUNDS = 360;
const STILL = 0.12; // metres, the rope has found its place
const ROUND = RADIUS * 1.08; // the rope aims at a slightly wider bend

/** The same closed line with knots at equal distances. */
export function evenly(line: readonly Spot[], step: number): Spot[] {
  const n = line.length;
  const at = [0];
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[(i + 1) % n]] as [Spot, Spot];
    at.push((at[i] as number) + Math.hypot(b.x - a.x, b.z - a.z));
  }
  const length = at[n] as number;
  const count = Math.max(8, Math.round(length / step));
  let k = 0;
  return Array.from({ length: count }, (_, i) => {
    const wanted = (i / count) * length;
    while (k < n - 1 && (at[k + 1] as number) < wanted) k++;
    const [a, b] = [line[k], line[(k + 1) % n]] as [Spot, Spot];
    const t = (wanted - (at[k] as number)) / (((at[k + 1] as number) - (at[k] as number)) || 1);
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t };
  });
}
export const lengthOf = (line: readonly Spot[]): number => line.reduce((sum, a, i) => {
  const b = line[(i + 1) % line.length] as Spot;
  return sum + Math.hypot(b.x - a.x, b.z - a.z);
}, 0);

/** Takes the shaking of a hand out of the line. */
function calm(line: Spot[], times: number): Spot[] {
  const n = line.length;
  let now = line;
  for (let k = 0; k < times; k++) now = now.map((p, i) => {
    const [a, b] = [now[(i + n - 1) % n], now[(i + 1) % n]] as [Spot, Spot];
    return { x: (a.x + b.x + p.x * 2) / 4, z: (a.z + b.z + p.z * 2) / 4 };
  });
  return now;
}

/** Can no road lie on this cell? */
const closed = (grid: Grid, cx: number, cz: number): boolean => cx < 0 || cz < 0 || cx >= COLUMNS || cz >= ROWS || !!grid.wall[cz * COLUMNS + cx] || !!grid.owner[cz * COLUMNS + cx];

/** Nearest point of something that blocks the road, at most `reach` metres away. */
export function nearestWall(grid: Grid, { x, z }: Spot, reach: number): { x: number; z: number; far: number } | null {
  let best: { x: number; z: number; far: number } | null = null;
  const [c0, c1, r0, r1] = [Math.floor((x - reach - DESK.left) / CELL), Math.floor((x + reach - DESK.left) / CELL), Math.floor((z - reach - DESK.back) / CELL), Math.floor((z + reach - DESK.back) / CELL)];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (!closed(grid, c, r)) continue;
    const [left, back] = [DESK.left + c * CELL, DESK.back + r * CELL];
    const [nx, nz] = [Math.min(left + CELL, Math.max(left, x)), Math.min(back + CELL, Math.max(back, z))];
    const far = Math.hypot(x - nx, z - nz);
    if (far < reach && (!best || far < best.far)) best = far > 0 ? { x: nx, z: nz, far } : { x: left + CELL / 2, z: back + CELL / 2, far: 0 };
  }
  return best;
}

/** Opens bends that are too sharp: two knots of a round bend never come closer than its chord. */
function unbend(rope: Spot[]): number {
  const n = rope.length;
  let moved = 0;
  for (const reach of [2, 4, 7, 11]) {
    const arc = reach * 2 * STEP;
    if (reach * 2 >= n / 2) continue;
    const chord = 2 * ROUND * Math.sin(Math.min(Math.PI / 2, arc / (2 * ROUND)));
    for (let i = 0; i < n; i++) {
      const [a, b] = [rope[i], rope[(i + reach * 2) % n]] as [Spot, Spot];
      const [dx, dz] = [b.x - a.x, b.z - a.z];
      const d = Math.hypot(dx, dz) || 0.01;
      if (d >= chord) continue;
      const push = ((chord - d) / d) * 0.24;
      moved = Math.max(moved, push * d);
      a.x -= dx * push;
      a.z -= dz * push;
      b.x += dx * push;
      b.z += dz * push;
    }
  }
  return moved;
}

function leaveWalls(rope: Spot[], grid: Grid, narrow: Uint8Array): number {
  let moved = 0;
  for (const p of rope) {
    const cell = cellAt(p.x, p.z);
    if (cell >= 0 && !narrow[cell]) continue;
    const wall = nearestWall(grid, p, SIDE + 1.5);
    if (!wall) continue;
    const [dx, dz] = [p.x - wall.x, p.z - wall.z];
    const d = Math.hypot(dx, dz) || 0.01;
    const push = Math.min(4, (SIDE + 1.5 - wall.far) * 0.6) / d;
    moved = Math.max(moved, push * d);
    p.x += dx * push;
    p.z += dz * push;
  }
  return moved;
}

/** Knots that have drifted apart come back, otherwise the rope would grow. */
function tighten(rope: Spot[]): void {
  const n = rope.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = [rope[i], rope[(i + 1) % n]] as [Spot, Spot];
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const d = Math.hypot(dx, dz) || 0.01;
    if (d <= STEP) continue;
    const pull = ((d - STEP) / d) * 0.4;
    a.x += dx * pull;
    a.z += dz * pull;
    b.x -= dx * pull;
    b.z -= dz * pull;
  }
}

/** Two parts side by side need room for both, roads that cross are fine. */
function leaveSelf(rope: Spot[]): number {
  const n = rope.length;
  let moved = 0;
  const skip = Math.ceil(FAR / STEP);
  for (let i = 0; i < n; i++) for (let j = i + skip; j < n && i + n - j >= skip; j++) {
    const [a, b] = [rope[i], rope[j]] as [Spot, Spot];
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    if (dx > APART || dx < -APART || dz > APART || dz < -APART) continue;
    const d = Math.hypot(dx, dz) || 0.01;
    if (d >= APART) continue;
    const [a2, b2] = [rope[(i + 1) % n], rope[(j + 1) % n]] as [Spot, Spot];
    const [ax, az, bx, bz] = [a2.x - a.x, a2.z - a.z, b2.x - b.x, b2.z - b.z];
    if (Math.abs(ax * bz - az * bx) > 0.55 * Math.hypot(ax, az) * Math.hypot(bx, bz)) continue;
    const push = (Math.min(5, APART - d) * 0.3) / d;
    moved = Math.max(moved, push * d);
    a.x -= dx * push;
    a.z -= dz * push;
    b.x += dx * push;
    b.z += dz * push;
  }
  return moved;
}

/** The road under a drawn line, as a closed row of knots `step` metres apart. */
export function rope(drawn: readonly Spot[], grid: Grid, step: number): Spot[] {
  const narrow = tooNarrow(grid);
  let now = calm(evenly(goAround(calm(evenly(drawn, STEP), 6), narrow), STEP), 4);
  const most = now.length * 1.6 + 40;
  for (let k = 0; k < ROUNDS && now.length < most; k++) {
    const moved = Math.max(unbend(now), leaveSelf(now), leaveWalls(now, grid, narrow));
    tighten(now);
    if (k % 6 !== 5) continue;
    if (moved < STILL) break;
    now = calm(evenly(now, STEP), 1);
  }
  return evenly(calm(now, 2), step);
}
