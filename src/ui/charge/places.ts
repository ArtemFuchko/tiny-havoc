import type { PropName } from '../../maps/kit';
import { seeded } from '../../maps/textures';
import type { Corner, Frame, Life, Row } from './layouts';

// Where every part of a frame stands on a screen of this shape. The middle of the screen is 0 0, it is 10 units high.
export const HIGH = 10;
const SPREAD = 0.5; // seconds until the farthest part begins to come, they start at the button of the super
export interface Spot {
  thing: PropName;
  x: number;
  y: number;
  z: number;
  angle: number; // the way into the picture is up at 0
  inward: readonly [x: number, y: number];
  size: number;
  life: Life;
  delay: number; // seconds
  phase: number;
}
/** Turns of the four corners and edges, counted from the lower left corner and the lower edge. */
const TURNS = [0, Math.PI / 2, Math.PI, -Math.PI / 2] as const;
const SIDES = { b: [0], s: [1, 3], t: [2] } as const;

export function spotsOf(frame: Frame, aspect: number): Spot[] {
  const random = seeded(77);
  const [w, h] = [(HIGH * aspect) / 2, HIGH / 2];
  const between = ([from, to]: readonly [number, number]): number => from + (to - from) * random();
  const spots: Spot[] = [];
  const add = (thing: PropName, x: number, y: number, angle: number, inward: readonly [number, number], more: { size: number; life: Life; z: number; upright?: boolean }): void => void spots.push({
    thing, x, y, z: more.z, angle: more.upright ? 0 : angle, inward, size: more.size, life: more.life,
    delay: (Math.hypot(x + w, y + h) / Math.hypot(w * 2, h * 2)) * SPREAD, phase: random() * Math.PI * 2,
  });

  const edge = (row: Row, side: number): void => {
    const turn = TURNS[side] as number;
    const long = side % 2 ? HIGH : HIGH * aspect;
    const free = long - 2 * (row.skip ?? 0);
    const count = Math.max(1, Math.round(free / row.gap));
    const things = [row.thing].flat();
    for (let i = 0; i < count; i++) {
      const along = -free / 2 + (free * (i + 0.5 + (row.even ? 0 : (random() - 0.5) * 0.5))) / count;
      const deep = between(row.deep) - (side % 2 ? w : h);
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const lean = side % 2 ? (row.up ?? 0) * (side === 1 ? -1 : 1) : 0;
      const wobble = row.even ? 0 : (random() - 0.5) * 0.24;
      add(things[(i + side) % things.length] as PropName, along * cos - deep * sin, along * sin + deep * cos, turn + lean + wobble, [-sin, cos], { size: between(row.size), life: row.life, z: (row.z ?? 0) + (i % 2) * 0.12, upright: row.upright });
    }
  };
  for (const row of frame.rows) for (const side of row.sides) for (const n of SIDES[side as keyof typeof SIDES]) edge(row, n);

  const corner = (part: Corner, side: number): void => {
    const [sx, sy] = [side === 1 || side === 2 ? 1 : -1, side > 1 ? 1 : -1];
    add(part.thing, sx * (w - part.x), sy * (h - part.y), TURNS[side] as number, [-sx * Math.SQRT1_2, -sy * Math.SQRT1_2], { size: part.size[side > 1 ? 1 : 0], life: part.life, z: part.z ?? 0, upright: part.upright });
  };
  for (const part of frame.corners) TURNS.forEach((_, side) => corner(part, side));
  return spots;
}
