import type { Group } from 'three';
import { sound } from '../audio/sounds';
import { dust, explode, trail } from '../core/fx';
import { angleDelta, clamp, damp } from '../core/math';
import { pace } from '../core/pace';
import { scene } from '../core/renderer';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t } from '../i18n';
import { edgesAt } from '../maps/curls';
import { above, advance, between, lift, paceAt } from '../maps/stunts';
import { follow, headingAt, meet, pointAt, wayTo } from '../maps/track';
import { hit } from './damage';
import { blink, createShotMesh, forget, type Rope } from './looks';
import { clearTethers, hookSize, showRope, tie, trailRope, updateTethers } from './tether';

export type ShotKind = 'plasma' | 'spikes' | 'tyre' | 'heart' | 'ball' | 'rocket' | 'mine' | 'harpoon' | 'swap';

interface Stats { speed: number; life: number; reach: number; color: string; size: number }
const STATS: Record<ShotKind, Stats> = {
  plasma: { speed: 85, life: 1.2, reach: 2.4, color: '#35e0ff', size: 1.5 },
  spikes: { speed: 66, life: 1.1, reach: 2.8, color: '#ff4a2e', size: 1 },
  tyre: { speed: 34, life: 3.2, reach: 2.7, color: '#ff6a14', size: 2 },
  heart: { speed: 36, life: 3.5, reach: 2.6, color: '#ff5fa8', size: 1.4 },
  ball: { speed: 58, life: 1.3, reach: 3, color: '#8b8893', size: 1.2 },
  rocket: { speed: 42, life: 3.5, reach: 2.6, color: '#ff9a2e', size: 2 },
  mine: { speed: 0, life: 22, reach: 2.7, color: '#ff8a2a', size: 0 },
  harpoon: { speed: 95, life: 3.4, reach: 2.8, color: '#ffffff', size: 0 },
  swap: { speed: 0, life: 6, reach: 3, color: '#b14bff', size: 2.6 },
};
/** Metres at which missiles still find somebody: on a fast track everything is further apart. */
export const homingRange = (): number => 80 * pace.now;
const ROLLS: Partial<Record<ShotKind, number>> = { plasma: 9, spikes: 5, rocket: 4, ball: 7, swap: 6 }; // turns around their nose, radians per second
const TALL = 2.6; // a car that jumps higher than this is missed
const TOSS = { time: 0.55, high: 2.4, from: 2.6, back: 2.2, ahead: 9.5 }; // how the mace throws a mine over the cabin: seconds, metres; it starts behind and lands in front of the car

export interface Shot {
  kind: ShotKind;
  owner: Racer;
  mesh: Group;
  rope: Rope | null;
  age: number;
  life: number;
  x: number; z: number; vx: number; vz: number;
  y: number; // height of the road under it, shots fly straight over holes
  high: number; // over the road, of a mine in the air
  pitch: number; // the nose goes up and down with the road
  route: number;
  from: number; // the road of its owner when it was shot
  sample: number;
  // Homing shots fly along the road to their target instead of straight.
  target: Racer | null;
  speed: number;
  progress: number;
  offset: number;
  onArrive: ((target: Racer, owner: Racer) => void) | null;
}

let shots: Shot[] = [];
export const flying = (): readonly Shot[] => shots;

function launch(kind: ShotKind, owner: Racer, extra: Partial<Shot>): Shot {
  const mesh = createShotMesh(kind);
  scene.add(mesh);
  const rope = kind === 'harpoon' ? showRope() : null;
  const shot: Shot = {
    kind, owner, mesh, rope, age: 0, life: STATS[kind].life,
    x: owner.x, z: owner.z, vx: 0, vz: 0, y: owner.y, high: 0, pitch: 0, route: owner.route, from: owner.route, sample: owner.sample,
    target: null, speed: 0, progress: owner.progress + 3, offset: owner.offset, onArrive: null, ...extra,
  };
  shots.push(shot);
  return shot;
}

/** Gentle help with aiming: a shot turns to a rival who is almost in front of the nose. */
function aim(owner: Racer, angle: number): number {
  let best = 0.13;
  let result = angle;
  for (const r of state.racers) {
    const distance = Math.hypot(r.x - owner.x, r.z - owner.z);
    if (r === owner || r.finished || distance > 75 * pace.now) continue;
    const off = angleDelta(angle, Math.atan2(-(r.z - owner.z), r.x - owner.x));
    if (Math.abs(off) >= best) continue;
    best = Math.abs(off);
    result = angle + off;
  }
  return result;
}

const BACK = 0.5; // of its usual speed over the ground: whoever follows drives towards it anyway
/** Straight shot; `turn` is the angle from the nose, positive to the left. `back`: out of the back of the car, at whoever follows. */
export function shootStraight(owner: Racer, kind: ShotKind, turn = 0, back = false): void {
  const angle = turn === 0 ? aim(owner, owner.heading + (back ? Math.PI : 0)) : owner.heading + turn;
  const [fx, fz] = [Math.cos(angle), -Math.sin(angle)];
  const [v, along] = [STATS[kind].speed * pace.now * (back ? BACK : 1), back ? 0 : 1];
  launch(kind, owner, { x: owner.x + fx * 3.2, z: owner.z + fz * 3.2, vx: fx * v + owner.vx * along, vz: fz * v + owner.vz * along });
}

export function shootHoming(owner: Racer, kind: ShotKind, target: Racer, onArrive: Shot['onArrive'] = null, speed = STATS[kind].speed * pace.now + Math.max(20, owner.speed)): void {
  launch(kind, owner, { target, speed, onArrive, from: kind === 'swap' ? 0 : owner.route }); // a swap finds everybody, also across to another road
}

/** The mace throws it over the cabin onto the road in front, so the player sees where it lies. It does nothing to its owner. */
export function throwMine(owner: Racer): void {
  launch('mine', owner, { progress: owner.progress - TOSS.back, speed: Math.max(0, owner.speed) + (TOSS.back + TOSS.ahead) / TOSS.time });
}

/** Flies along the road until it lies there. Returns false when there is no road under it. */
function moveMine(shot: Shot, dt: number): boolean {
  const flies = shot.age < TOSS.time;
  if (flies) shot.progress += shot.speed * dt * paceAt(shot.progress, shot.route);
  const p = pointAt(shot.progress, shot.route);
  const t = Math.min(1, shot.age / TOSS.time);
  Object.assign(shot, { x: p.x - p.tz * shot.offset, z: p.z + p.tx * shot.offset, y: p.y + p.bank * shot.offset, high: TOSS.from * (1 - t) + 4 * TOSS.high * t * (1 - t) });
  shot.mesh.rotation.set(0, headingAt(shot.progress, shot.route), Math.atan(p.slope) + (1 - t) * 9, 'YXZ');
  blink(shot.mesh, shot.age, !flies);
  if (flies || shot.age - dt >= TOSS.time) return true;
  const { solid } = follow(shot.x, shot.z, shot.sample, shot.route);
  if (solid) {
    for (let i = 0; i < 5; i++) dust(shot.x, shot.y, shot.z);
    sound('mineset', shot);
  }
  return solid;
}

/** Along the road of its owner until the roads meet, then along the one of its target. */
function moveHoming(shot: Shot, target: Racer, dt: number): boolean {
  const route = wayTo(shot.progress, shot.from, target.route);
  shot.progress += shot.speed * dt * paceAt(shot.progress, route);
  const left = target.progress - shot.progress;
  shot.offset += (target.offset - shot.offset) * damp(left < 25 ? 9 : 2.2, dt);
  const p = pointAt(shot.progress, route);
  shot.y = p.y + p.bank * shot.offset + Math.max(0, target.y - target.road) * clamp(1 - left / 20, 0, 1); // up to a car that is in the air
  shot.pitch = Math.atan(p.slope);
  shot.x = p.x - p.tz * shot.offset;
  shot.z = p.z + p.tx * shot.offset;
  shot.mesh.rotation.set(0, headingAt(shot.progress, route), shot.pitch, 'YXZ');
  shot.route = route;
  return left < 1.5;
}

/** Returns false when a straight shot is gone. */
function moveStraight(shot: Shot, dt: number): boolean {
  advance(shot, shot.progress, shot.route, dt);
  const spot = follow(shot.x, shot.z, shot.sample, shot.route);
  shot.sample = spot.sample;
  shot.route = spot.route;
  shot.progress = spot.along;
  // Never into a climb. Down a slope it sinks a little later, over a hole it hardly does.
  shot.y = spot.solid && spot.y > shot.y ? spot.y : shot.y + (spot.y - shot.y) * damp(spot.solid ? 26 : 5, dt);
  const v = Math.hypot(shot.vx, shot.vz) || 1;
  const climb = (spot.slope * (spot.tx * shot.vx + spot.tz * shot.vz)) / v;
  shot.pitch += (Math.atan(climb) - shot.pitch) * damp(18, dt);
  shot.mesh.rotation.set(0, Math.atan2(-shot.vz, shot.vx), shot.pitch, 'YXZ');
  const [low, high] = edgesAt(spot.along, spot.route);
  const room = spot.route ? 4 : 1.3;
  if (spot.offset > low - room && spot.offset < high + room) return true;
  if (shot.kind !== 'tyre') {
    explode(above(shot, 0.8), STATS[shot.kind].color, 0.5);
    return false;
  }
  // Tyres bounce off the rail and keep rolling.
  const out = Math.sign(spot.offset);
  const across = (-spot.tz * shot.vx + spot.tx * shot.vz) * out;
  if (across > 0) {
    shot.vx += 2 * across * spot.tz * out;
    shot.vz -= 2 * across * spot.tx * out;
    sound('bounce', shot);
  }
  return true;
}

function findVictim(shot: Shot): Racer | undefined {
  const { reach } = STATS[shot.kind];
  if (shot.kind === 'mine' && shot.age < 0.35) return undefined;
  return state.racers.find((r) => r !== shot.owner && !r.finished && r.stun <= 0 && Math.abs(r.y - shot.y) < TALL && meet(r, shot) && between(r, shot, shot.progress, shot.route) < reach);
}

function step(shot: Shot, dt: number): void {
  shot.age += dt;
  shot.life -= dt;
  const { target } = shot;
  if (target?.finished) shot.life = 0;
  else if (target) {
    if (moveHoming(shot, target, dt)) {
      shot.life = 0;
      if (shot.onArrive) shot.onArrive(target, shot.owner);
      if (shot.rope && shot.owner.pulled > 0) {
        tie(shot.owner, target, shot.rope, shot.mesh);
        shot.rope = null; // it stays where it has caught him
        return;
      }
      if (shot.onArrive) return;
      hit(target, shot.owner);
    }
  } else if (!(shot.kind === 'mine' ? moveMine : moveStraight)(shot, dt)) shot.life = 0;
  else {
    const victim = findVictim(shot);
    if (victim) {
      shot.life = 0;
      if (hit(victim, shot.owner) && shot.kind === 'mine' && shot.owner.isPlayer) state.news = t('{car} hit your mine!', { car: victim.spec.name });
    }
  }
  const { size, color } = STATS[shot.kind];
  shot.mesh.position.set(shot.x, shot.y + (shot.kind === 'mine' ? 0.12 + shot.high : shot.kind === 'tyre' ? 0.95 : 1.1), shot.z);
  if (shot.kind === 'tyre') shot.mesh.rotateZ(-shot.age * 24);
  else if (shot.kind in ROLLS) shot.mesh.rotateX(shot.age * (ROLLS[shot.kind] ?? 0));
  lift(shot.mesh, shot.progress, shot.route);
  if (shot.rope) {
    shot.mesh.scale.setScalar(hookSize(shot.progress - shot.owner.progress));
    trailRope(shot.rope, shot.owner, shot, shot.age);
  }
  if (size) trail(above(shot, 1), color, size);
}

/** A mine dropped in time blows up the missile that chases its owner. */
function minesStopMissiles(): void {
  for (const mine of shots) {
    if (mine.kind !== 'mine' || mine.life <= 0) continue;
    const missile = shots.find((s) => s.target === mine.owner && s.kind !== 'swap' && s.life > 0 && Math.hypot(s.x - mine.x, s.z - mine.z) < 4);
    if (!missile) continue;
    mine.life = missile.life = 0;
    explode(above(mine, 0.8), '#ff8a2a', 1);
    sound('explosion', mine);
  }
}

function remove(shot: Shot): void {
  forget(shot.mesh);
  if (shot.rope) forget(shot.rope.group);
}

export function updateShots(dt: number): void {
  for (const shot of shots) step(shot, clamp(dt, 0, 0.05));
  minesStopMissiles();
  updateTethers(dt);
  shots = shots.filter((shot) => {
    if (shot.life > 0) return true;
    if (shot.kind !== 'harpoon' || shot.rope) remove(shot);
    return false;
  });
}

export function clearShots(): void {
  shots.forEach(remove);
  shots = [];
  clearTethers();
}
