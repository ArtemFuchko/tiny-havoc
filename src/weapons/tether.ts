import { Vector3, type Group } from 'three';
import { sparkle } from '../core/fx';
import { clamp } from '../core/math';
import { scene } from '../core/renderer';
import type { Racer } from '../core/types';
import { above, lift, real } from '../maps/stunts';
import { apart, headingAt, pointAt, wayTo } from '../maps/track';
import { createRope, forget, layRope, type Rope } from './looks';

// The rope between Rebel and its harpoon. While it flies the rope runs out behind it and hangs through, once it has caught somebody it is tight and pulls until it lets go.
const WINCH = { ahead: 0.7, high: 2.75 }; // where the rope leaves the turret
const TAIL = 1.9; // from the middle of the harpoon to the knot
const STUCK = { back: 2.9, high: 1.15 }; // where it sits in the car it has caught
const SAGS = { share: 0.045, most: 2.4 }; // of its length
const TIGHT = 0.25; // seconds until it is

/** The far harpoon is drawn larger, on a fast track it is soon only a dot. */
export const hookSize = (metres: number): number => 1.15 + Math.max(0, metres) * 0.011;

/** Something the end of a rope is tied to. */
interface End { progress: number; offset: number; route: number; high: number }

function lineOf(owner: Racer, end: End, slack: number, time: number): Vector3[] {
  const from = owner.progress + WINCH.ahead;
  const far = end.progress - from;
  const n = clamp(Math.ceil(far / 3.5), 2, 96);
  const sag = Math.min(SAGS.most, far * SAGS.share) * slack;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const metres = from + far * t;
    const way = wayTo(metres, owner.route, end.route);
    const p = pointAt(metres, way);
    // Small waves run along it, at both ends it is held.
    const held = Math.min(1, t * 5, (1 - t) * 5);
    const offset = owner.offset + (end.offset - owner.offset) * t + Math.sin(metres * 0.42 - time * 15) * (0.1 + 0.55 * slack) * held;
    const high = Math.max(0.3, (WINCH.high + Math.max(0, owner.y - owner.road)) * (1 - t) + end.high * t - sag * 4 * t * (1 - t));
    return real({ x: p.x - p.tz * offset, y: p.y + p.bank * offset + high, z: p.z + p.tx * offset }, metres, way);
  });
}

/** Behind a harpoon that flies. */
export function trailRope(rope: Rope, owner: Racer, shot: { progress: number; offset: number; route: number; pitch: number }, age: number): void {
  layRope(rope, lineOf(owner, { ...shot, progress: shot.progress - TAIL, high: 1.1 }, 1, age));
}

interface Tether { owner: Racer; target: Racer; rope: Rope; hook: Group; age: number }
let tethers: Tether[] = [];
/** It has caught somebody: harpoon and rope stay as long as the owner is pulled. */
export function tie(owner: Racer, target: Racer, rope: Rope, hook: Group): void {
  tethers.push({ owner, target, rope, hook, age: 0 });
}

function drop({ rope, hook }: Tether): void {
  forget(rope.group);
  forget(hook);
}

export function updateTethers(dt: number): void {
  tethers = tethers.filter((tether) => {
    const { owner, target, rope, hook } = tether;
    tether.age += dt;
    if (apart(owner, target)) { // one of them has taken another road since: the rope slips off, the pull stays
      drop(tether);
      return false;
    }
    const near = target.progress - owner.progress < 7;
    if (owner.pulled <= 0 || near || target.finished || owner.finished) {
      owner.pulled = Math.min(owner.pulled, 0.25);
      sparkle(above(target, 1.4), '#ffe2a0');
      drop(tether);
      return false;
    }
    const progress = target.progress - STUCK.back;
    const p = pointAt(progress, target.route);
    hook.position.set(p.x - p.tz * target.offset, target.y + STUCK.high, p.z + p.tx * target.offset);
    hook.scale.setScalar(hookSize(progress - owner.progress));
    hook.rotation.set(0, headingAt(progress, target.route), 0.12, 'YXZ');
    lift(hook, progress, target.route);
    layRope(rope, lineOf(owner, { progress: progress - TAIL, offset: target.offset, route: target.route, high: STUCK.high - 0.2 + target.y - target.road }, Math.max(0, 1 - tether.age / TIGHT), tether.age * 2.4));
    return true;
  });
}

export function clearTethers(): void {
  tethers.forEach(drop);
  tethers = [];
}
export const showRope = (): Rope => {
  const rope = createRope();
  scene.add(rope.group);
  return rope;
};
