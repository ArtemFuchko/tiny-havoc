import { ctx } from './canvas';
import { rand } from './math';
import { state } from './state';

export function burst(x: number, y: number, color: string): void {
  for (let i = 0; i < 9; i++) state.particles.push({ x, y, vx: rand(-100, 100), vy: rand(-100, 100), life: rand(0.2, 0.6), color });
}

export function updateFx(dt: number): void {
  for (const q of state.particles) {
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.life -= dt;
  }
  state.particles = state.particles.filter((q) => q.life > 0);
}

export function drawFx(): void {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 4, 4);
  }
  ctx.globalAlpha = 1;
}
