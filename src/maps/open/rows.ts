import type { Sphere } from 'three';
import { squeezeAt } from '../curls';
import { touchMode } from '../../core/input';
import { put, type Place, type PropName, type Props } from '../kit';
import { camera } from '../../core/renderer';
import { seeded } from '../textures';
import { TRACK_LENGTH, pointAt } from '../track';
import { hillAt } from './hills';
import { lakeAt } from './lakes';
import { LOOP_ROOM, groundRoads, otherRoad, underSpiral } from './roads';
import { onTick } from '../world';
import { BUMPER, landAt, rim } from './land';

// Things beside a long track: rows that follow the road and woods in the country behind them.
export interface Row {
  things: readonly (readonly [name: PropName, size: number])[];
  every: number; // metres between two of them on one side
  out: readonly [near: number, far: number]; // metres behind the bumper
  sides?: readonly (-1 | 1)[];
  look?: 'road' | 'along' | 'any'; // where their front points to
  loose?: number; // 0 stands exactly every so many metres, 1 anywhere
  room?: number; // metres kept free to other roads
  skip?: (metres: number, side: number) => boolean;
}

const PART = 110; // metres of road per draw call, so what is far behind the camera is left out
type Lists = Map<string, { name: PropName; places: Place[] }>;

function hand(lists: Lists, name: PropName, metres: number, place: Place): void {
  const key = `${name}|${Math.floor(metres / PART)}`;
  const list = lists.get(key) ?? { name, places: [] };
  list.places.push(place);
  lists.set(key, list);
}

const CLOSE = 20; // metres from a part where its things get all their triangles; a phone does without
const REACH = touchMode ? 85 : 130; // times its size, from there on a thing is a few points high
const BULBS = { many: 500, reach: 90 }; // small lights of a thing are seen from close by only

/** Small things are left out sooner than houses, and everything further away is the light version. */
function show(props: Props, lists: Lists, sight: number, close = touchMode ? 0 : CLOSE, shadow = true): void {
  const parts = [...lists.values()].flatMap(({ name, places }) => {
    const reach = Math.min(sight, Math.max(...places.map((p) => p.size)) * REACH);
    const far = put(props, name, places, true);
    const near = close > 0 ? put(props, name, places) : [];
    if (!shadow) for (const mesh of far) mesh.castShadow = false;
    const { center, radius } = far[0]?.boundingSphere as Sphere;
    return [{ far, near, center, radius, reach }];
  });
  onTick(() => {
    for (const { far, near, center, radius, reach } of parts) {
      const away = center.distanceTo(camera.position) - radius;
      const whole = near.length > 0 && away < close;
      for (const mesh of near) mesh.visible = whole;
      for (const mesh of far) mesh.visible = !whole && away < (mesh.userData.glows && (mesh.geometry.index?.count ?? 0) > BULBS.many * 3 ? BULBS.reach : reach);
    }
  });
}

export function buildRows(props: Props, rows: readonly Row[], seed = 5): void {
  const random = seeded(seed * 7919);
  for (let i = 0; i < 5; i++) random();
  const lists: Lists = new Map();
  for (const { route, from, to, scale } of groundRoads()) for (const { things, every, out, sides = [-1, 1], look = 'any', loose = 0.6, room = 6, skip } of rows) for (const side of sides) {
    for (let k = 0; from + k * every * scale < to - (every / 2) * scale; k++) {
      const metres = from + (k + 0.5 + (random() - 0.5) * loose) * every * scale;
      const [name, size] = things[Math.floor(random() * things.length)] as readonly [PropName, number];
      const back = out[0] + (out[1] - out[0]) * random();
      const turn = random();
      if (skip?.(metres, side)) continue;
      const p = pointAt(metres, route);
      const { aside, up } = rim(metres, side, route);
      const offset = aside + BUMPER + back;
      const [x, z] = [p.x - p.tz * side * offset, p.z + p.tx * side * offset];
      const ground = landAt(x, z);
      if (ground.far < offset - 3 || ground.far < aside + BUMPER + room * 0.3 || otherRoad(x, z, route).gap < BUMPER + Math.max(room * 0.3, size * 0.6) || !clear(metres, offset, route) || (lakeAt(x, z).deep && !(route && back < 2.6)) || underSpiral(x, z, size * 2.6, size) || hillAt(x, z) > 0.5) continue;
      const heading = (Math.atan2(-p.tz, p.tx) * 180) / Math.PI;
      const front = look === 'road' ? heading + side * 90 + (turn - 0.5) * 24 : look === 'along' ? heading : turn * 360;
      hand(lists, name, metres, { x, y: Math.max(ground.y, back < 8 ? p.y + up : -99) - 0.12, z, size: size * (0.9 + random() * 0.2), turn: front });
    }
  }
  show(props, lists, 420);
}

/** Nothing stands in a canyon or where a loop needs its room. */
const clear = (metres: number, offset: number, route: number): boolean =>
  [-6, -3, 0, 3, 6].every((d) => pointAt(metres + d, route).solid) && (offset > LOOP_ROOM || [-14, 0, 14].every((d) => !squeezeAt(metres + d, route)));

/** Trees all over the country. */
export function buildWoods(props: Props, names: readonly (readonly [PropName, number])[], count: number, taken: (x: number, z: number) => boolean = () => false, from = 60, to = 300, seed = 3): void {
  const random = seeded(seed * 104729);
  for (let i = 0; i < 5; i++) random();
  const lists: Lists = new Map();
  for (let tries = 0, done = 0; tries < count * 6 && done < count; tries++) {
    const metres = random() * TRACK_LENGTH;
    const p = pointAt(metres);
    const side = random() < 0.5 ? -1 : 1;
    const offset = from + (to - from) * random() ** 1.6;
    const [x, z] = [p.x - p.tz * side * offset, p.z + p.tx * side * offset];
    const ground = landAt(x, z);
    if (ground.far < from || lakeAt(x, z).deep || hillAt(x, z) > 0.5 || taken(x, z)) continue;
    const [name, size] = names[Math.floor(random() * names.length)] as readonly [PropName, number];
    hand(lists, name, ground.metres, { x, y: ground.y - 0.3, z, size: size * (0.75 + random() * 0.5), turn: random() * 360 });
    done++;
  }
  show(props, lists, 420, 0, false);
}
