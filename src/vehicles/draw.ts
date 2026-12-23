import { ctx } from '../core/canvas';
import type { Car } from '../core/types';

export function drawCar(o: Car): void {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(o.a + Math.PI / 2); // the sprite is drawn nose-up (-y), heading 0 points to +x
  ctx.scale(o.s, o.s);
  ctx.fillStyle = '#0006';
  ctx.beginPath();
  ctx.ellipse(1, 3, 17, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20282a';
  ctx.fillRect(-10, -12, 6, 6);
  ctx.fillRect(7, -12, 6, 6);
  ctx.fillRect(-10, 7, 6, 6);
  ctx.fillRect(7, 7, 6, 6);
  ctx.fillStyle = o.color;
  ctx.beginPath();
  ctx.roundRect(-12, -16, 24, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#263a42';
  ctx.beginPath();
  ctx.roundRect(-8, -8, 16, 11, 3);
  ctx.fill();
  ctx.fillStyle = '#f6e5ad';
  ctx.fillRect(-8, -15, 5, 2);
  ctx.fillRect(3, -15, 5, 2);
  ctx.restore();
}
