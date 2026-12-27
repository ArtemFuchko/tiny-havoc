import * as THREE from 'three';
import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { explode } from '../core/fx';
import { clamp } from '../core/math';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { canvasTexture } from '../maps/textures';
import { edgesAt } from '../maps/curls';
import { lift, real } from '../maps/stunts';
import { onRoute, pointAt } from '../maps/track';
import { spin } from './damage';
import { createSheet, decal, drape, inside, moveHazard, place, remove, removeSheet, type Hazard, type Spot } from './hazards';
import { createBomb, forget } from './looks';

// Air strike: bombs hunt one car, one after another. A mark runs along the road in front of the car and follows every turn of it,
// then it stands still and a bomb comes down there. Dodging means braking or swerving after the mark has stopped, three times in a row.
const BOMBS = 3;
const HUNT = 0.7; // seconds a mark runs in front of the car
const STAND = 1.1; // seconds from there to the bang
const RADIUS = 6.2;
const FALL = 55; // m/s
const LOUD = 45; // metres at which the player's camera shakes

interface Raid { owner: Racer; target: Racer; left: number; hunting: Hazard | null; turn: number }
interface Bomb { mark: Hazard; raid: Raid; body: THREE.Group; fill: THREE.Mesh }
let raids: Raid[] = [];
let bombs: Bomb[] = [];

const paint = (filled: boolean): THREE.MeshBasicMaterial => decal(canvasTexture(256, 256, (c, w) => {
  c.translate(w / 2, w / 2);
  c.fillStyle = c.strokeStyle = filled ? '#ff2a1c' : '#ffffff';
  c.lineWidth = 20;
  c.beginPath();
  c.arc(0, 0, 108, 0, Math.PI * 2);
  if (filled) return c.fill();
  c.stroke();
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(34, 0);
    c.lineTo(88, -26);
    c.lineTo(88, 26);
    c.fill();
  }
}));
const [hunts, stands, filling] = [paint(false), paint(false), paint(true)];
hunts.color.set('#ffc21a');
stands.color.set('#ff2a1c');
filling.opacity = 0.62;

export function callStrike(owner: Racer, target: Racer): void {
  raids.push({ owner, target, left: BOMBS, hunting: null, turn: 0 });
}

/** Where the car will be when the bomb lands, if it goes on like now. */
function aim(car: Racer): Spot {
  const progress = car.progress + Math.max(0, car.speed) * STAND;
  const route = car.route && onRoute(progress, car.route) ? car.route : 0;
  const here = pointAt(car.progress, car.route);
  const sideways = car.vz * here.tx - car.vx * here.tz;
  const [left, right] = edgesAt(progress, route);
  return { route, progress, offset: clamp(car.offset + sideways * STAND, left, right) };
}

function drop(raid: Raid, mark: Hazard): void {
  mark.mesh.material = stands;
  moveHazard(mark, mark, Math.PI / 4);
  const body = createBomb();
  scene.add(body);
  bombs.push({ mark, raid, body, fill: createSheet(filling, 2) });
  raid.left--;
  raid.hunting = null;
  sound('whistle', mark);
}

function land({ mark, raid }: Bomb): void {
  const { x, y, z, progress, route } = mark;
  for (const [dx, dz] of [[0, 0], [3.4, 2.4], [-3.4, 2.4], [1, -3.6]] as const) explode(real({ x: x + dx, y: y + 0.55, z: z + dz }, progress, route), '#ff6a1c', 1.4);
  sound('explosion', { x, z });
  const { player } = state;
  if (player && Math.hypot(player.x - x, player.z - z) < LOUD) shakeCamera(0.9);
  for (const r of state.racers) {
    if (r === raid.owner || !inside(mark, r)) continue;
    const shielded = r.shield > 0;
    if ((spin(r, raid.owner) || shielded) && r === raid.target) raid.left = 0; // a shield stops the whole raid
  }
}

function hunt(raid: Raid, dt: number): void {
  const { owner, target } = raid;
  const over = raid.left <= 0 || target.finished || target.stun > 0;
  if (over) {
    raid.left = 0;
    if (raid.hunting) remove(raid.hunting);
    raid.hunting = null;
    return;
  }
  raid.hunting ??= place({ kind: 'strike', owner, target, ...aim(target), along: RADIUS, across: RADIUS, life: HUNT + STAND, hunting: HUNT }, hunts);
  const mark = raid.hunting;
  mark.hunting = Math.max(0, mark.hunting - dt);
  moveHazard(mark, aim(target), (raid.turn += dt * 4));
  if (mark.hunting === 0) drop(raid, mark);
}

function clean({ body, fill }: Bomb): void {
  forget(body);
  removeSheet(fill);
}

/** Runs before `updateHazards`, which takes marks away when their time is over. */
export function updateStrikes(dt: number): void {
  bombs = bombs.filter((bomb) => {
    const { mark, body, fill } = bomb;
    const left = mark.life - dt;
    const size = RADIUS * clamp(1 - left / STAND, 0.02, 1);
    drape(fill, mark, size, size);
    body.position.set(mark.x, mark.y + Math.max(0, left) * FALL, mark.z);
    body.rotation.set(0, -left * 5, 0);
    lift(body, mark.progress, mark.route);
    if (left > 0) return true;
    land(bomb);
    clean(bomb);
    return false;
  });
  raids = raids.filter((raid) => {
    hunt(raid, dt);
    return raid.left > 0;
  });
}

export function clearStrikes(): void {
  bombs.forEach(clean);
  [raids, bombs] = [[], []];
}
