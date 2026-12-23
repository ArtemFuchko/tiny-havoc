import { ctx } from '../core/canvas';
import { rand } from '../core/math';
import { state } from '../core/state';

/** Tabletop arena: cardboard tiles and a few stains. */
export function drawArena(): void {
  const { w, h } = state;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#b9a57e';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.strokeStyle = '#8c7958';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.12;
  for (let x = 0; x < w; x += 34) for (let y = 0; y < h; y += 34) ctx.strokeRect(x + rand(-2, 2), y + rand(-2, 2), 34, 34);
  ctx.restore();
  ctx.fillStyle = '#7b6a4e';
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 173 + 80) % w, (i * 97 + 130) % h, rand(10, 25), rand(5, 12), 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
