import { el } from '../ui/dom';
import { state } from './state';

export const canvas = el<HTMLCanvasElement>('#game');
export const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

export function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.w = window.innerWidth;
  state.h = window.innerHeight;
  canvas.width = state.w * dpr;
  canvas.height = state.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
