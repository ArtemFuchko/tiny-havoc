import type { Object3D } from 'three';
import { clamp } from '../core/math';

/** How hard the car is being pushed around; loose parts swing with it. */
export interface Sway { ahead: number; side: number; aheadSpeed: number; sideSpeed: number; time: number; toss: number } // toss: 1 to 0 while the mace throws a mine
export const calm = (): Sway => ({ ahead: 0, side: 0, aheadSpeed: 0, sideSpeed: 0, time: Math.random() * 9, toss: 0 });

/** Springs: `push` and `turn` are -1..1. */
export function swing(s: Sway, push: number, turn: number, dt: number): void {
  const step = Math.min(dt, 0.04);
  s.time += step;
  s.aheadSpeed += ((push * 0.9 - s.ahead) * 46 - s.aheadSpeed * 3.2) * step;
  s.sideSpeed += ((turn * 0.9 - s.side) * 46 - s.sideSpeed * 3.2) * step;
  s.ahead = clamp(s.ahead + s.aheadSpeed * step, -1.3, 1.3);
  s.side = clamp(s.side + s.sideSpeed * step, -1.3, 1.3);
}

type Move = (part: Object3D, s: Sway, speed: number, dt: number) => void;
const ball = (delay: number): Move => (part, s) => {
  part.rotation.z = -s.ahead * 0.55 + Math.sin(s.time * 3.1 + delay) * 0.05 + Math.sin(s.toss * Math.PI) * 2.6;
  part.rotation.x = -s.side * 0.5 + Math.sin(s.time * 2.3 + delay) * 0.05;
};

/** Moving parts of the models by node name. A part that is not listed stands still. */
export const MOVES: Readonly<Record<string, Move>> = {
  fan: (part, _s, speed, dt) => { part.rotation.x += (3 + Math.abs(speed) * 0.5) * dt; },
  dish: (part, _s, _speed, dt) => { part.rotation.y += dt * 1.1; },
  antenna: (part, s) => { part.rotation.z = s.ahead * 0.3; part.rotation.x = -s.side * 0.3; },
  bow: (part, s, speed) => {
    part.rotation.z = s.ahead * 0.1;
    part.rotation.x = -s.side * 0.1;
    part.scale.y = 1 + Math.sin(s.time * 13) * clamp(speed / 45, 0, 1) * 0.035;
  },
  sail: (part, s, speed) => {
    part.scale.x = 1 + clamp(speed / 45, 0, 1) * 0.35 + Math.sin(s.time * 5) * 0.09;
    part.rotation.z = s.ahead * 0.05;
  },
  flag: (part, s, speed) => {
    part.rotation.y = Math.sin(s.time * (5 + speed * 0.12)) * 0.22;
    part.scale.z = 1 + Math.sin(s.time * 9) * 0.5;
  },
  harpoon: (part, s) => { part.rotation.y = s.side * 0.25; },
  swing_left: ball(0),
  swing_right: ball(1.7),
};
