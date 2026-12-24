import type { Racer } from '../core/types';
import { TRACK_LENGTH, pointAt } from '../maps/track';
import { el } from './dom';

const SIZE = { w: 300, h: 150 };
const SCALE = 0.74;
const at = (x: number, z: number): [number, number] => [SIZE.w / 2 + x * SCALE, SIZE.h / 2 + z * SCALE];
let outline: Path2D | null = null;

function trackOutline(): Path2D {
  const path = new Path2D();
  for (let d = 0; d < TRACK_LENGTH; d += 5) {
    const p = pointAt(d);
    path.lineTo(...at(p.x, p.z));
  }
  path.closePath();
  return path;
}

export function drawMinimap(racers: readonly Racer[]): void {
  const canvas = el<HTMLCanvasElement>('#minimap');
  const c = canvas.getContext('2d');
  if (!c) return;
  if (canvas.width !== SIZE.w) Object.assign(canvas, { width: SIZE.w, height: SIZE.h });
  outline ??= trackOutline();
  c.clearRect(0, 0, SIZE.w, SIZE.h);
  c.lineJoin = 'round';
  c.lineWidth = 17;
  c.strokeStyle = 'rgba(20,20,28,.65)';
  c.stroke(outline);
  c.lineWidth = 11;
  c.strokeStyle = '#c9c7d2';
  c.stroke(outline);
  const start = pointAt(0);
  const [sx, sy] = at(start.x, start.z);
  c.fillStyle = '#17171d';
  c.fillRect(sx - 2, sy - 7, 5, 14);
  // The player is drawn last, bigger and with a white ring.
  for (const r of [...racers].reverse()) {
    c.beginPath();
    c.arc(...at(r.x, r.z), r.isPlayer ? 9 : 6, 0, Math.PI * 2);
    c.fillStyle = r.spec.color;
    c.fill();
    c.lineWidth = r.isPlayer ? 4 : 2;
    c.strokeStyle = r.isPlayer ? '#ffffff' : '#17171d';
    c.stroke();
  }
}
