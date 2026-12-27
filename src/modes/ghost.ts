import { type Material, Mesh } from 'three';
import { ghostLevel, goalsOf, medalsOf } from '../career/medals';
import { angleDelta, clamp } from '../core/math';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { lift } from '../maps/stunts';
import { RACE, headingAt, plan, pointAt, routeInfo } from '../maps/track';
import { createModel, type CarModel } from '../vehicles/model';
import { fadeGhost, ghostEdge, ghostSkin } from './ghostLook';

// The glowing car of the ghost mode: the player's own best drive, or as long as there is a faster medal a steady drive in its time.
interface Drive { time: number; path: number[]; ways?: number[] } // metres and offset ten times a second, both in decimetres, and which way beside the main road it took
const EVERY = 0.1;
const START = 1.3; // seconds a steady drive needs to be at full speed: less than any car, so it is ahead from the first metre and has to be caught
const BENDS = [0.4, 0.7, 1] as const; // how much of the inside of a bend it takes, for every medal
const EYES = 160; // metres it looks ahead

const keyOf = (car: string, { name, road }: TrackPlan): string => `tiny-havoc-ghost-${car}-${name}${road ? `-${road}` : ''}`;
export function bestDrive(car: string, track: TrackPlan): Drive | null {
  try {
    return JSON.parse(localStorage.getItem(keyOf(car, track)) ?? 'null') as Drive | null;
  } catch {
    return null;
  }
}

let body: CarModel | null = null;
let drive: Drive | null = null;
let steady = 0;
let skill = 1;
let spot = { x: 0, z: 0 }; // on the flat map, also in a loop
let record: number[] = [];
let ways: number[] = [];

/** A steady drive over the whole track in `steady` seconds. */
function paced(seconds: number): number {
  const top = (RACE + 5) / (steady - START / 2);
  return -5 + (seconds < START ? (top * seconds ** 2) / (2 * START) : top * (seconds - START / 2));
}

/** Its line through the bends, metres from the middle: it shows how to drive them. */
function lineAt(metres: number): number {
  let turn = 0;
  for (let d = -20; d < EYES; d += 10) turn += angleDelta(headingAt(metres + d), headingAt(metres + d + 10)) * (d < EYES * 0.6 ? 1 : 0.5);
  return clamp(-turn * 1.6, -1, 1) * (routeInfo(0).half - 2.4) * skill;
}

export function startGhost(player: Racer): void {
  clearGhost();
  record = [];
  ways = [];
  if (state.mode !== 'ghost') return;
  const best = bestDrive(player.spec.name, plan);
  const won = medalsOf(player.spec.name, plan.name, 'ghost');
  const goals = goalsOf(plan, 'ghost', player.spec.name);
  // Whoever has not driven the time of the last medal yet has something to chase, also when medals are there from easier days.
  // On a new track a good driver does not have to begin with the slow one.
  const usual = ghostLevel();
  const level = goals.findIndex(({ need }, i) => i >= usual && (!won[i] || i === goals.length - 1) && (!best || need < best.time));
  drive = level < 0 ? best : null;
  steady = goals[level]?.need ?? best?.time ?? 60;
  skill = BENDS[level] ?? 1;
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

export function updateGhost(player: Racer): void {
  if (!body) return;
  const at = state.elapsed / EVERY;
  while (record.length / 2 <= at && !player.finished) {
    record.push(Math.round(player.progress * 10), Math.round(player.offset * 10));
    ways.push(player.route);
  }
  const i = Math.floor(at);
  const step = (k: number, what: 0 | 1): number => ((drive?.path[Math.min(k, (drive.path.length >> 1) - 1) * 2 + what] ?? 0) / 10);
  const metres = drive ? step(i, 0) + (step(i + 1, 0) - step(i, 0)) * (at - i) : paced(state.elapsed);
  const route = drive?.ways?.[i] ?? 0;
  // Where it changes from one road to another its place in between means nothing.
  const same = !drive?.ways || drive.ways[i + 1] === route;
  const offset = drive ? step(i, 1) + (same ? (step(i + 1, 1) - step(i, 1)) * (at - i) : 0) : lineAt(metres) * clamp(state.elapsed / 3, 0, 1);
  const p = pointAt(metres, route);
  // Next to the player it fades, otherwise it would hide the own car.
  const seen = Math.min(1, (Math.hypot(metres - player.progress, offset - player.offset) - 2.5) / 3);
  body.root.visible = metres < RACE + 30 && seen > 0;
  fadeGhost(seen);
  spot = { x: p.x - p.tz * offset, z: p.z + p.tx * offset };
  body.root.position.set(spot.x, p.y + 0.02, spot.z);
  body.root.rotation.set(0, headingAt(metres, route), Math.atan(p.slope));
  lift(body.root, metres, route);
}

/** Where it drives, for the map. */
export const ghostSpot = (): { x: number; z: number } | null => (body ? spot : null);

/** Keeps the drive if it is the best one so far. */
export function keepDrive(player: Racer): boolean {
  const best = bestDrive(player.spec.name, plan);
  if (state.mode !== 'ghost' || (best && best.time <= player.time)) return false;
  try {
    localStorage.setItem(keyOf(player.spec.name, plan), JSON.stringify({ time: player.time, path: record, ways }));
  } catch {
    // No room or no storage: the next drive starts without it.
  }
  return true;
}

export function clearGhost(): void {
  if (!body) return;
  scene.remove(body.root);
  body.dispose();
  body = null;
  drive = null;
}
