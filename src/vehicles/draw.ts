import { ctx } from '../core/canvas';
import type { Car } from '../core/types';

const sprites: Record<string, HTMLImageElement> = {};
const names = ['speedster','racer','bandit','tank','nightrider','drifter','pirate','cute','rebel','military'];
for (const name of names) {
  const img = new Image();
  img.src = new URL(`../assets/cars/${name}.svg`, import.meta.url).href;
  sprites[name] = img;
}

export function drawCar(car: Car, model = 'speedster', highlight = false): void {
  const image = sprites[model] ?? sprites.speedster!;
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.a + Math.PI / 2);
  if (highlight) {
    ctx.shadowColor = '#f7d15a';
    ctx.shadowBlur = 14;
  }
  if (image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, -car.r * .92, -car.r * 1.45, car.r * 1.84, car.r * 2.9);
  } else {
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(-car.r * .7, -car.r, car.r * 1.4, car.r * 2, 6);
    ctx.fill();
  }
  ctx.restore();
}
