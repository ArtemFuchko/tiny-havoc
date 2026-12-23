import { ctx } from '../core/canvas';
import type { Car } from '../core/types';
import { state } from '../core/state';

export function shoot(from: Car, angle: number, enemy = false): void {
  const speed = enemy ? 260 : 430;
  state.bullets.push({
    x: from.x + Math.cos(angle) * 16,
    y: from.y + Math.sin(angle) * 16,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 1.5,
    enemy,
  });
}

export function moveBullets(dt: number): void {
  for (const b of state.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }
}

export function cullBullets(): void {
  const { w, h } = state;
  state.bullets = state.bullets.filter((b) => b.life > 0 && b.x > -20 && b.x < w + 20 && b.y > -20 && b.y < h + 20);
}

export function drawBullets(): void {
  for (const b of state.bullets) {
    ctx.fillStyle = b.enemy ? '#ff8b76' : '#fff0a5';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
