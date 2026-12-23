import { clamp, rand } from '../core/math';
import type { Car } from '../core/types';

export function createCar(x: number, y: number, color: string, angle = 0, scale = 1): Car {
  return { x, y, color, a: angle, r: 13 * scale, s: scale, hp: 1, cd: rand(0.2, 1), v: 0 };
}

export interface DriveInput { turn: number; throttle: number; boost: boolean }

/** Arcade toy-car physics: turn, accelerate, drag, speed cap, stay inside the table. */
export function drive(c: Car, inp: DriveInput, dt: number, w: number, h: number): void {
  c.a += inp.turn * 3.1 * dt;
  c.v += inp.throttle * (inp.boost ? 330 : 210) * dt;
  c.v *= Math.pow(0.965, dt * 60);
  c.v = clamp(c.v, -120, inp.boost ? 330 : 240);
  c.x = clamp(c.x + Math.cos(c.a) * c.v * dt, 22, w - 22);
  c.y = clamp(c.y + Math.sin(c.a) * c.v * dt, 22, h - 22);
}
