import { ctx } from '../core/canvas';
import { state } from '../core/state';

export interface TrackPoint { x: number; y: number }

// Rounded circuit: start/finish on the lower straight, clockwise direction.
export function getTrackPoints(w = state.w, h = state.h): TrackPoint[] {
  return [
    { x: w * 0.28, y: h * 0.79 },
    { x: w * 0.72, y: h * 0.79 },
    { x: w * 0.82, y: h * 0.52 },
    { x: w * 0.72, y: h * 0.21 },
    { x: w * 0.28, y: h * 0.21 },
    { x: w * 0.18, y: h * 0.52 },
  ];
}

export function drawArena(): void {
  const { w, h } = state;
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#5d8150');
  bg.addColorStop(1, '#294b36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Grass texture and miniature trees around the circuit.
  for (let i = 0; i < 95; i++) {
    const x = (i * 197 + 31) % w;
    const y = (i * 131 + 73) % h;
    ctx.fillStyle = i % 2 ? '#71945a' : '#3f6944';
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rocky outcrops and stylized trees outside the racing line.
  for (let i = 0; i < 18; i++) {
    const x = (i * 173 + 45) % w;
    const y = (i * 109 + 35) % h;
    if (x > w * .12 && x < w * .88 && y > h * .12 && y < h * .88) continue;
    ctx.fillStyle = '#6f7565';
    ctx.beginPath();
    ctx.ellipse(x, y, 18 + i % 12, 12 + i % 8, .3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#31563a';
    ctx.beginPath();
    ctx.arc(x + 24, y - 12, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#527b48';
    ctx.beginPath();
    ctx.arc(x + 20, y - 17, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  const left = w * .18, top = h * .21, width = w * .64, height = h * .58;
  const radius = Math.min(95, w * .12, h * .17);
  const road = new Path2D();
  road.roundRect(left, top, width, height, radius);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#b7b9b0';
  ctx.lineWidth = 112;
  ctx.stroke(road);
  ctx.strokeStyle = '#333b3d';
  ctx.lineWidth = 100;
  ctx.stroke(road);
  ctx.strokeStyle = '#4c5555';
  ctx.lineWidth = 88;
  ctx.stroke(road);
  ctx.setLineDash([22, 24]);
  ctx.strokeStyle = '#d9d4b8';
  ctx.lineWidth = 2;
  ctx.stroke(road);
  ctx.setLineDash([]);

  // Red-and-white curbs on the outer edge.
  ctx.strokeStyle = '#f2eee0';
  ctx.lineWidth = 8;
  ctx.stroke(road);
  ctx.strokeStyle = '#d63c35';
  ctx.lineWidth = 8;
  ctx.setLineDash([18, 18]);
  ctx.stroke(road);
  ctx.setLineDash([]);

  // Start / finish stripe across the lower straight.
  const sx = w * .31, ex = w * .69, sy = h * .79;
  const cell = 10;
  for (let row = 0; row < 7; row++) for (let col = 0; col < 4; col++) {
    ctx.fillStyle = (row + col) % 2 ? '#f5f4ed' : '#20272a';
    ctx.fillRect(sx + col * cell, sy - 47 + row * cell, cell, cell);
  }
  ctx.fillStyle = '#f5f4ed';
  ctx.font = '900 11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('START / FINISH', w * .5, sy - 57);

  // Trackside barriers and a small start gantry.
  ctx.fillStyle = '#d9d9cf';
  ctx.fillRect(w * .39, h * .105, w * .22, 9);
  ctx.fillStyle = '#d33b34';
  for (let i = 0; i < 8; i++) ctx.fillRect(w * .395 + i * w * .026, h * .105, 12, 9);
  ctx.fillStyle = '#20272a';
  ctx.fillRect(w * .405, h * .075, w * .19, 30);
  ctx.fillStyle = '#f5c34c';
  ctx.font = '900 12px system-ui';
  ctx.fillText('TINY HAVOC GRAND PRIX', w * .5, h * .095);
}
