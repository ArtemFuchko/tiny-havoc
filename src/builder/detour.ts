import { CELL } from './catalog';
import { COLUMNS, DESK, ROWS, cellAt, type Grid } from './grid';
import { SIDE, nearestWall, type Spot } from './line';

// A line drawn right through a globe goes around it: the piece that has no room for a road is replaced by the shortest free way.
const LONGEST = 90; // cells, a longer way around is not what the player meant
const middle = (cell: number): Spot => ({ x: DESK.left + ((cell % COLUMNS) + 0.5) * CELL, z: DESK.back + (Math.floor(cell / COLUMNS) + 0.5) * CELL });

/** Cells where the middle of a road may not lie. */
export function tooNarrow(grid: Grid): Uint8Array {
  return Uint8Array.from({ length: COLUMNS * ROWS }, (_, cell) => (nearestWall(grid, middle(cell), SIDE + CELL / 2) ? 1 : 0));
}

/** Shortest free way between two cells, straight steps cost 1 and slanted ones 1.41. */
function wayAround(narrow: Uint8Array, from: number, to: number): Spot[] | null {
  const cost = new Map<number, number>([[from, 0]]);
  const before = new Map<number, number>();
  const rings: number[][] = [[from]]; // cells by their rounded cost
  for (let ring = 0; ring < rings.length && ring < LONGEST * 2; ring++) for (const cell of rings[ring] ?? []) {
    if (cell === to) {
      const way: Spot[] = [];
      for (let c: number | undefined = to; c !== undefined; c = before.get(c)) way.unshift(middle(c));
      return way;
    }
    const [cx, cz, so] = [cell % COLUMNS, Math.floor(cell / COLUMNS), cost.get(cell) as number];
    if (Math.floor(so * 2) < ring) continue; // reached cheaper before
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const [x, z] = [cx + dx, cz + dz];
      const next = z * COLUMNS + x;
      if (x < 0 || z < 0 || x >= COLUMNS || z >= ROWS || narrow[next]) continue;
      const total = so + Math.hypot(dx, dz);
      if (total >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, total);
      before.set(next, cell);
      (rings[Math.floor(total * 2)] ??= []).push(next);
    }
  }
  return null;
}

export function goAround(line: readonly Spot[], narrow: Uint8Array): Spot[] {
  const n = line.length;
  const shut = line.map(({ x, z }) => {
    const cell = cellAt(x, z);
    return cell < 0 || !!narrow[cell];
  });
  const first = shut.findIndex((s) => !s);
  if (first < 0 || !shut.includes(true)) return [...line];
  const out: Spot[] = [];
  for (let k = 0; k < n; k++) {
    const i = (first + k) % n;
    out.push(line[i] as Spot);
    let end = k + 1;
    while (end < n && shut[(first + end) % n]) end++;
    if (end === k + 1) continue;
    const [a, b] = [line[i], line[(first + end) % n]] as [Spot, Spot];
    const way = wayAround(narrow, cellAt(a.x, a.z), cellAt(b.x, b.z));
    if (way) out.push(...way.slice(1, -1));
    else for (let j = k + 1; j < end; j++) out.push(line[(first + j) % n] as Spot);
    k = end - 1;
  }
  return out;
}
