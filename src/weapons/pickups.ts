import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { sound } from '../audio/sounds';
import { sparkle } from '../core/fx';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture, glowTexture } from '../maps/textures';
import { WALL_WAY, edgesAt, wallAt } from '../maps/curls';
import { between, lift, real } from '../maps/stunts';
import { humpAt } from '../maps/heights';
import { heapThere } from '../maps/slide';
import { RACE, TRACK_LENGTH, indexAt, meet, plan, pointAt, routeInfo } from '../maps/track';
import { MAX_CHARGES } from './abilities';
import { bonusSpots, looseRoads, type Bonus } from './bonuses';

type Kind = 'charge' | 'shield';
/** A crate that a monkey has stolen: from where it flies and for how long. It is only there after a theft. */
interface Throw { x: number; y: number; z: number; time: number; left: number }
interface Pickup { kind: Kind; mesh: THREE.Group; fixed: Bonus | null; loot: Throw | null; route: number; sample: number; metres: number; offset: number; x: number; y: number; z: number; drop: number; respawn: number } // `drop` is how high it still is in the air, a `fixed` one always waits in the same place

const CHARGES = 9; // golden crates per kilometre
const SHIELDS = 1.7; // blue ones
const SPREAD: Record<Kind, number> = { charge: 11, shield: 12.4 }; // metres to both sides of the middle
const APART = 11; // metres between two of them
const FIRST = 45; // metres after the start line without any
const DROP = 16; // metres a new one falls from
const HEIGHT = 1.6;
const REACH = 2.7;
const WIDE_REACH = 4.2; // Cute collects from further away
const RESPAWN: Record<Kind, number> = { charge: 4, shield: 12 };
const SHIELD_TIME = 8;
const GONE = 24; // seconds a fixed one stays away: the crowd has to come first
const SPREAD_OF = 12.6; // half width of the road these spreads are for

const COLORS: Record<Kind, { face: string; edge: string; line: string; glow: string }> = {
  charge: { face: '#ffb21c', edge: '#ffe27a', line: '#c96a05', glow: '#ffb02a' },
  shield: { face: '#1f8df2', edge: '#a5dcff', line: '#0b4fa3', glow: '#3fa9ff' },
};

let pickups: Pickup[] = [];
let time = 0;
const crateLooks = new Map<Kind, THREE.Material>();

/** Golden boxes carry a question mark, blue ones a shield. */
function crateMaterial(kind: Kind): THREE.Material {
  const known = crateLooks.get(kind);
  if (known) return known;
  const { face, edge, line } = COLORS[kind];
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = face;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = edge;
    c.lineWidth = 26;
    c.strokeRect(13, 13, w - 26, h - 26);
    c.strokeStyle = line;
    c.lineWidth = 7;
    c.strokeRect(30, 30, w - 60, h - 60);
    c.font = '800 190px Kanit, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [color, d] of [[line, 7], ['#ffffff', 0]] as const) {
      c.fillStyle = color;
      if (kind === 'charge') c.fillText('?', w / 2 + d, h / 2 + 10 + d);
      else c.fill(new Path2D(`M${128 + d} ${52 + d}l62 22v50c0 42-26 68-62 84c-36-16-62-42-62-84v-50z`));
    }
  });
  const look = new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.5, roughness: 0.35 });
  crateLooks.set(kind, look);
  return look;
}

const free = (metres: number, offset: number, route: number): boolean => pickups.every((p) => p.route !== route || Math.hypot(metres - p.metres, (offset - p.offset) * 2) > APART);

/** It turns and swings above its place. */
function hang({ mesh, x, y, z, drop, metres, route }: Pickup): void {
  mesh.position.set(x, y + drop + Math.sin(time * 2.8 + x) * 0.18, z);
  mesh.rotation.set(0, time * 1.3 + x, 0);
  lift(mesh, metres, route);
}

/** Distance from the middle of the road; some next to a wall hang on it. */
function somewhere(metres: number, usual: number, route: number): number {
  const side = Math.random() < 0.5 ? -1 : 1;
  const [low, high] = edgesAt(metres, route);
  const spread = usual * Math.max(1, routeInfo(0).half / SPREAD_OF);
  if (!route && wallAt(metres, side) > 0.9 && Math.random() < 0.35) return (side < 0 ? low : high) - side * WALL_WAY.reach * (0.15 + Math.random() * 0.6);
  return Math.max(low + 2, Math.min(high - 2, (Math.random() * 2 - 1) * spread));
}

/** Finds a place nobody expects: anywhere on the lap, but not over a hole and not next to another crate. */
function throwDown(p: Pickup, air = false): void {
  if (p.fixed) {
    const { metres, offset, route, high } = p.fixed;
    place(p, metres, offset, route, high);
  } else for (let tries = 0; tries < 30; tries++) {
    const metres = FIRST + Math.random() * (Math.min(RACE, TRACK_LENGTH) - FIRST);
    // Where two roads run side by side, each of them gets its share.
    const way = looseRoads().find(({ from, to }) => metres > from && metres < to && Math.random() < 0.5)?.route ?? 0;
    const offset = somewhere(metres, SPREAD[p.kind], way);
    if (!isRoad(metres, offset, way) || !isRoad(metres - 9, offset, way) || (tries < 29 && !free(metres, offset, way))) continue;
    place(p, metres, offset, way, 0);
    p.drop = air ? DROP : 0;
    break;
  }
  hang(p);
  p.mesh.visible = true;
}

/** The avalanche would bury it. */
const onHeap = (metres: number, offset: number): boolean => !!plan.slide && metres > plan.slide.at - plan.slide.ramp - 4 && metres < plan.slide.at + 14 && Math.abs(offset) < plan.slide.half + 4;
/** No hole here, also none in the middle of the road? */
const isRoad = (metres: number, offset: number, route: number): boolean => !onHeap(metres, offset) && pointAt(metres, route).solid && (route > 0 || !humpAt(plan.jumps, metres, offset).hole);

function place(p: Pickup, metres: number, offset: number, route: number, high: number): void {
  const spot = pointAt(metres, route);
  const [x, z] = [spot.x - spot.tz * offset, spot.z + spot.tx * offset];
  Object.assign(p, { metres, offset, route, x, y: spot.y + HEIGHT + high, z, sample: indexAt(metres, route), drop: 0, respawn: 0 });
}

/** Makes the crates of the current map; `resetPickups` throws them on the road. */
export function buildPickups(): void {
  pickups.forEach((p) => scene.remove(p.mesh));
  const box = new RoundedBoxGeometry(2.1, 2.1, 2.1, 2, 0.2);
  const glowMap = glowTexture();
  const make = (kind: Kind): ((fixed?: Bonus) => Pickup) => {
    const material = crateMaterial(kind);
    const halo = new THREE.SpriteMaterial({ map: glowMap, color: COLORS[kind].glow, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, transparent: true });
    return (fixed) => {
      const crate = new THREE.Mesh(box, material);
      crate.castShadow = true;
      const glow = new THREE.Sprite(halo);
      glow.scale.setScalar(5.6);
      const mesh = new THREE.Group().add(crate, glow);
      scene.add(mesh);
      return { kind, mesh, fixed: fixed ?? null, loot: null, route: 0, sample: 0, metres: -999, offset: 0, x: 0, y: 0, z: 0, drop: 0, respawn: 0 };
    };
  };
  const [gold, blue] = [make('charge'), make('shield')];
  const many = (per: number): number => Math.max(1, Math.round((TRACK_LENGTH / 1000) * per));
  const loot = (plan.tolls ?? []).map(() => Object.assign(gold(), { loot: { x: 0, y: 0, z: 0, time: 1, left: 0 } }));
  pickups = [...loot, ...bonusSpots().map((spot) => (spot.kind === 'charge' ? gold : blue)(spot)), ...Array.from({ length: many(CHARGES) }, () => gold()), ...Array.from({ length: many(plan.shields ?? SHIELDS) }, () => blue())];
  resetPickups();
}

/** Weapons load by themselves in a hunt, so only shields lie on the road there. */
const missing = ({ kind }: Pickup): boolean => state.mode === 'hunt' && kind === 'charge';

/** Every race finds them in other places. */
export function resetPickups(): void {
  for (const p of pickups) p.mesh.visible = false;
  if (state.mode === 'ghost') return;
  for (const p of pickups) p.metres = -999;
  for (const p of pickups) {
    if (p.loot || missing(p)) {
      p.respawn = Infinity;
      continue;
    }
    p.respawn = 0;
    throwDown(p);
    if (!p.fixed?.late) continue;
    p.mesh.visible = false;
    p.respawn = 0.1;
  }
}

function collect(p: Pickup, car: Racer): void {
  if (p.kind === 'charge') car.charges = Math.min(MAX_CHARGES, car.charges + 1);
  else car.shield = SHIELD_TIME;
  p.respawn = p.loot ? Infinity : p.fixed ? GONE : RESPAWN[p.kind];
  p.mesh.visible = false;
  sparkle(real(p, p.metres, p.route), COLORS[p.kind].glow);
  if (car.isPlayer) state.deeds.crates++;
  if (car.isPlayer) sound(p.kind === 'charge' ? 'crate' : 'shield');
}

const ARC = 13; // metres that a thrown crate goes up
function flyOn(mesh: THREE.Group, it: Throw, dt: number): void {
  it.left -= dt;
  const t = Math.min(1, 1 - it.left / it.time);
  mesh.position.lerp(new THREE.Vector3(it.x, it.y, it.z), 1 - t);
  mesh.position.y += ARC * 4 * t * (1 - t);
  mesh.rotation.set(t * 11, t * 7, 0);
}
/** The monkey over toll `i` throws a charge to this place of the road. */
export function tossCrate(i: number, from: { x: number; y: number; z: number }, metres: number, offset: number, time: number): void {
  const p = pickups.filter(({ loot }) => loot)[i];
  if (!p) return;
  place(p, metres, offset, 0, 0);
  p.loot = { ...from, time, left: time };
  p.mesh.visible = true;
}

export function updatePickups(dt: number): void {
  time += dt;
  for (const p of pickups) {
    if (p.fixed?.late && !heapThere()) continue;
    if (p.respawn > 0) {
      p.respawn -= dt;
      if (p.respawn <= 0) throwDown(p, true); // it falls from the sky somewhere else
      continue;
    }
    p.drop = Math.max(0, p.drop - dt * 26);
    hang(p);
    if (p.loot && p.loot.left > 0) {
      flyOn(p.mesh, p.loot, dt);
      continue;
    }
    const taker = state.racers.find((r) => !r.finished && r.stun <= 0 && p.drop < 2 && Math.abs(r.y + HEIGHT - p.y) < 3 && meet(r, p) && between(r, p, p.metres, p.route) < (r.spec.action === 'heart' ? WIDE_REACH : REACH));
    if (taker) collect(p, taker);
  }
}

/** Where the next golden crate waits that a car can still steer to, so many metres in front of it. */
export function crateAhead({ progress, route, offset }: Racer, from: number, to: number): number | null {
  const at = ((progress % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  const near = pickups.filter((p) => p.kind === 'charge' && p.route === route && p.respawn <= 0 && !p.drop && p.metres - at > from && p.metres - at < to && Math.abs(p.offset - offset) < (p.metres - at) * 0.3);
  return near.sort((a, b) => a.metres - b.metres)[0]?.offset ?? null;
}
