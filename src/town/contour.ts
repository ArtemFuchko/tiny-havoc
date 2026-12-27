// Turns a field of numbers into a level surface with smooth edges: inside is where they are below zero. Streets, rivers and everything a player draws on the ground of a plot are made with it. Pure maths, metres; x goes right, z comes towards the reader.
export interface Point { x: number; z: number }
/** Numbers at the corners of `wide` by `deep` cells, row after row; the first corner lies at `x`, `z`. */
export interface Field { x: number; z: number; cell: number; wide: number; deep: number; at: Float32Array }
export interface Line { points: Point[]; closed: boolean } // the surface lies on its right
export interface Surface { triangles: number[]; lines: Line[] } // three corners of x and z for every triangle, they look up

export function field(x: number, z: number, cell: number, wide: number, deep: number, value: (x: number, z: number) => number): Field {
  const at = new Float32Array((wide + 1) * (deep + 1));
  for (let k = 0, n = 0; k <= deep; k++) for (let i = 0; i <= wide; i++) at[n++] = value(x + i * cell, z + k * cell);
  return { x, z, cell, wide, deep, at };
}
/** Where one field is inside and all others are outside. */
export const without = (one: Field, others: readonly Field[], margin = 0): Field => ({ ...one, at: one.at.map((v, i) => Math.max(v, ...others.map(({ at }) => margin - (at[i] as number)))) });
export const turned = (one: Field): Field => ({ ...one, at: one.at.map((v) => -v) });

const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;

/** `skip` leaves out whole cells, something else lies there. */
export function surfaceOf({ x, z, cell, wide, deep, at }: Field, skip: (i: number, k: number) => boolean = () => false): Surface {
  const row = wide + 1;
  const triangles: number[] = [];
  const follow = new Map<number, number>(); // from the edge where the line enters a cell to the one where it leaves
  const cuts = new Map<number, Point>();
  const entered = new Set<number>();
  const plain = (i0: number, i1: number, k: number): void => {
    const [a, b, c, d] = [x + i0 * cell, x + i1 * cell, z + k * cell, z + (k + 1) * cell];
    triangles.push(a, c, b, d, b, c, a, c, a, d, b, d);
  };
  for (let k = 0; k < deep; k++) {
    let run = -1; // first of the full cells side by side, they need only two triangles
    for (let i = 0; i <= wide; i++) {
      const n = k * row + i;
      const values = i < wide && !skip(i, k) ? [at[n], at[n + 1], at[n + 1 + row], at[n + row]] as number[] : null;
      const inside = values ? values.filter((v) => v < 0).length : 0;
      if (inside === 4) {
        if (run < 0) run = i;
        continue;
      }
      if (run >= 0) plain(run, i, k);
      run = -1;
      if (!values || !inside) continue;
      const edges = [2 * n, 2 * (n + 1) + 1, 2 * (n + row), 2 * n + 1]; // along x and along z, shared with the next cell
      const outline: Point[] = [];
      const passed: { edge: number; out: boolean }[] = [];
      for (let e = 0; e < 4; e++) {
        const [from, to] = [CORNERS[e], CORNERS[(e + 1) % 4]] as [readonly [number, number], readonly [number, number]];
        const [v, w] = [values[e] as number, values[(e + 1) % 4] as number];
        if (v < 0) outline.push({ x: x + (i + from[0]) * cell, z: z + (k + from[1]) * cell });
        if (v < 0 === w < 0) continue;
        const t = v / (v - w);
        const cut = { x: x + (i + from[0] + (to[0] - from[0]) * t) * cell, z: z + (k + from[1] + (to[1] - from[1]) * t) * cell };
        outline.push(cut);
        cuts.set(edges[e] as number, cut);
        passed.push({ edge: edges[e] as number, out: v < 0 });
      }
      passed.forEach(({ edge, out }, p) => {
        if (!out) return;
        const next = passed[(p + 1) % passed.length]?.edge as number;
        follow.set(edge, next);
        entered.add(next);
      });
      for (let p = 1; p + 1 < outline.length; p++) {
        const [a, b, c] = [outline[0], outline[p], outline[p + 1]] as [Point, Point, Point];
        triangles.push(a.x, a.z, c.x, c.z, b.x, b.z);
      }
    }
  }
  const lines: Line[] = [];
  const walk = (start: number): void => {
    const points: Point[] = [];
    let edge: number | undefined = start;
    while (edge !== undefined) {
      points.push(cuts.get(edge) as Point);
      const next = follow.get(edge);
      follow.delete(edge);
      edge = next;
      if (edge === start) break;
    }
    lines.push({ points, closed: edge === start });
  };
  for (const edge of [...follow.keys()]) if (!entered.has(edge)) walk(edge); // those that begin at the border of the field
  for (const edge of [...follow.keys()]) if (follow.has(edge)) walk(edge);
  return { triangles, lines };
}

/** The same line in even steps and with softer corners. */
export function even({ points, closed }: Line, step: number, soften = 1): Line {
  let line = points;
  for (let turn = 0; turn < soften; turn++) {
    const n = line.length;
    line = line.map((p, i) => {
      const [a, b] = [line[(i - 1 + n) % n] as Point, line[(i + 1) % n] as Point];
      return !closed && (i === 0 || i === n - 1) ? p : { x: (a.x + 2 * p.x + b.x) / 4, z: (a.z + 2 * p.z + b.z) / 4 };
    });
  }
  const lengths = line.map((p, i) => {
    const q = line[(i + 1) % line.length] as Point;
    return !closed && i === line.length - 1 ? 0 : Math.hypot(q.x - p.x, q.z - p.z);
  });
  const long = lengths.reduce((sum, l) => sum + l, 0);
  const count = Math.max(closed ? 3 : 1, Math.round(long / step));
  const out: Point[] = [];
  let [i, before] = [0, 0];
  for (let s = 0; s < (closed ? count : count + 1); s++) {
    const want = (s / count) * long;
    while (i < line.length - 1 && before + (lengths[i] as number) < want) before += lengths[i++] as number;
    const [p, q] = [line[i] as Point, line[(i + 1) % line.length] as Point];
    const t = lengths[i] ? Math.min(1, (want - before) / (lengths[i] as number)) : 0;
    out.push({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t });
  }
  return { points: out, closed };
}

/** Metres to a line of points. */
export function awayFrom(points: readonly Point[], x: number, z: number): number {
  let least = Infinity;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i] as Point, points[i + 1] as Point];
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    const far = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (far < least) least = far;
  }
  return Math.sqrt(least);
}

/** A soft line through all points, a step of about `step` metres. */
export function curve(points: readonly (readonly [x: number, z: number])[], step = 3, closed = false): Point[] {
  const n = points.length;
  const get = (i: number): readonly [number, number] => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]) as readonly [number, number];
  const out: Point[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const parts = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let p = 0; p < parts; p++) {
      const t = p / parts;
      const mix = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push({ x: mix(0), z: mix(1) });
    }
  }
  const [x, z] = get(closed ? 0 : n - 1);
  out.push({ x, z });
  return out;
}
