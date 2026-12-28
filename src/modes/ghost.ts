import { type Material, Mesh } from 'three';
import { ghostLevel, goalsOf } from '../career/medals';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { RACE, headingAt, plan, pointAt } from '../maps/track';
import { createRacer } from '../scenes/rules';
import { animateModel, createModel, type CarModel } from '../vehicles/model';
import { driveGhost } from './ghostDriver';
import { fadeGhost, ghostEdge, ghostSkin } from './ghostLook';

// The glowing car of the ghost mode: the player's own best drive, or as long as there is none somebody who drives in the time of a medal.
interface Drive { time: number; path: number[]; ways: number[]; ups?: number[] } // ten times a second: metres and offset, the way beside the main road, how high over the road, lengths in decimetres
const EVERY = 0.1;
const FLIES = 0.35; // metres over the road, from there on it is in the air

const keyOf = (car: string, { name, road }: TrackPlan): string => `tiny-havoc-ghost-${car}-${name}${road ? `-${road}` : ''}`;
/** Drives from before the ghost could jump do not count. */
function bestDrive(car: string, track: TrackPlan): Drive | null {
  try {
    const drive = JSON.parse(localStorage.getItem(keyOf(car, track)) ?? 'null') as Drive | null;
    return drive?.ups ? drive : null;
  } catch {
    return null;
  }
}

let body: CarModel | null = null;
let car: Racer | null = null;
let drive: Drive | null = null;
let steady = 0;
let level = 0;
let before = 0; // how old the race was in the last frame
let record: Drive = { time: 0, path: [], ways: [], ups: [] };

export function startGhost(player: Racer): void {
  clearGhost();
  record = { time: 0, path: [], ways: [], ups: [] };
  before = 0;
  if (state.mode !== 'ghost') return;
  const best = bestDrive(player.spec.name, plan);
  const goals = goalsOf(plan, 'ghost', player.spec.name);
  // The best drive counts from the first try: once it is worth a medal, it is the ghost. Before that somebody else shows the way, on a new track as well as the player is used to.
  drive = best && best.time <= (goals[0]?.need ?? 0) ? best : null;
  level = ghostLevel();
  steady = goals[level]?.need ?? 60;
  car = createRacer(player.spec, 0, false);
  const model = createModel(player.spec);
  const parts: Mesh[] = [];
  model.root.traverse((o) => void (o instanceof Mesh && parts.push(o)));
  for (const part of parts) {
    part.castShadow = false;
    if ((part.material as Material).transparent) {
      part.visible = false;
      continue;
    }
    part.material = ghostSkin;
    const edge = new Mesh(part.geometry, ghostEdge);
    edge.frustumCulled = false;
    part.add(edge);
  }
  scene.add(model.root);
  body = model;
  updateGhost(player);
}

/** Writes down where the player is. */
function note(player: Racer, at: number): void {
  while (record.ways.length <= at && !player.finished) {
    record.path.push(Math.round(player.progress * 10), Math.round(player.offset * 10));
    record.ways.push(player.route);
    record.ups?.push(Math.max(0, Math.round((player.y - player.road) * 10)));
  }
}

/** Puts the car where the best drive was at this time, also in the air over a ramp. */
function replay(ghost: Racer, { path, ways, ups = [] }: Drive, at: number): void {
  const i = Math.min(Math.floor(at), ways.length - 1);
  const next = Math.min(i + 1, ways.length - 1);
  const between = (from = 0, to = 0): number => (from + (to - from) * Math.min(1, at - i)) / 10;
  const route = ways[i] ?? 0;
  const metres = between(path[i * 2], path[next * 2]);
  // Where it changes from one road to another its place in between means nothing.
  const offset = ways[next] === route ? between(path[i * 2 + 1], path[next * 2 + 1]) : (path[i * 2 + 1] ?? 0) / 10;
  const up = between(ups[i], ups[next]);
  const p = pointAt(metres, route);
  const speed = ((path[next * 2] ?? 0) - (path[i * 2] ?? 0)) / 10 / EVERY;
  Object.assign(ghost, {
    progress: metres, offset, route, speed, x: p.x - p.tz * offset, z: p.z + p.tx * offset, y: p.y + up, road: p.y, heading: headingAt(metres, route),
    air: up > FLIES, vy: up > FLIES ? ((ups[next] ?? 0) - (ups[i] ?? 0)) / 10 / EVERY + p.slope * speed : p.slope * speed, throttle: 1,
  });
}

export function updateGhost(player: Racer): void {
  if (!body || !car) return;
  const dt = Math.max(0, state.elapsed - before);
  before = state.elapsed;
  note(player, state.elapsed / EVERY);
  if (drive) replay(car, drive, state.elapsed / EVERY);
  else driveGhost(car, steady, level, dt);
  animateModel(car, body, dt);
  // Next to the player it fades, otherwise it would hide the own car.
  const seen = Math.min(1, (Math.hypot(car.progress - player.progress, car.offset - player.offset, car.y - player.y) - 2.5) / 3);
  body.root.visible = car.progress < RACE + 30 && seen > 0;
  fadeGhost(seen);
}

/** Where it drives, for the map. */
export const ghostSpot = (): { x: number; z: number } | null => (body ? car : null);

/** Keeps the drive if it is the best one so far. */
export function keepDrive(player: Racer): boolean {
  const best = bestDrive(player.spec.name, plan);
  if (state.mode !== 'ghost' || (best && best.time <= player.time)) return false;
  try {
    localStorage.setItem(keyOf(player.spec.name, plan), JSON.stringify({ ...record, time: player.time }));
  } catch {
    // No room or no storage: the next drive starts without it.
  }
  return true;
}

export function clearGhost(): void {
  if (!body) return;
  scene.remove(body.root);
  body.dispose();
  [body, car, drive] = [null, null, null];
}
