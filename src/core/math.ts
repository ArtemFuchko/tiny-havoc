import type { Point } from './types';

export const rand = (a: number, b: number): number => a + Math.random() * (b - a);
export const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand(0, arr.length))] as T;
