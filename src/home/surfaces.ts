import type * as THREE from 'three';
import { canvasTexture, seeded } from '../maps/textures';

// Painted walls, floor and view of the player's garage, before and after the repair.
type Ctx = CanvasRenderingContext2D;
type Random = () => number;
const M = 64; // points of a wall or floor picture in one metre

function cloud(c: Ctx, x: number, y: number, r: number, color: string): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, `${color.slice(0, 7)}00`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function crack(c: Ctx, random: Random, x: number, y: number, long: number, turn: number, wide: number): void {
  c.strokeStyle = '#2b2734cc';
  c.lineWidth = wide;
  c.beginPath();
  c.moveTo(x, y);
  for (let left = long; left > 0; left -= 14) {
    turn += (random() - 0.5) * 1.3;
    x += Math.cos(turn) * 14;
    y += Math.sin(turn) * 14;
    c.lineTo(x, y);
    if (wide > 1.6 && random() < 0.16) {
      c.stroke();
      crack(c, random, x, y, left * 0.45, turn + (random() < 0.5 ? 1 : -1), wide * 0.6);
      c.strokeStyle = '#2b2734cc';
      c.lineWidth = wide;
      c.beginPath();
      c.moveTo(x, y);
    }
  }
  c.stroke();
}

function blob(random: Random, x: number, y: number, r: number): Path2D {
  const path = new Path2D();
  const n = 22;
  for (let i = 0; i < n; i++) {
    const q = r * (0.7 + random() * 0.5);
    path.lineTo(x + Math.cos((i / n) * Math.PI * 2) * q * 1.35, y + Math.sin((i / n) * Math.PI * 2) * q);
  }
  path.closePath();
  return path;
}

/** Plaster that falls off, bricks behind it. */
export const oldWall = (long: number, high: number, seed: number): THREE.CanvasTexture => canvasTexture(long * M, high * M, (c, w, h) => {
  const random = seeded(seed);
  const tone = c.createLinearGradient(0, 0, 0, h);
  tone.addColorStop(0, '#7d8a86');
  tone.addColorStop(0.55, '#97a196');
  tone.addColorStop(1, '#6b6a66');
  c.fillStyle = tone;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) cloud(c, random() * w, random() * h, 50 + random() * 150, random() < 0.5 ? '#c4ccb822' : '#3f4a4826');
  for (let i = 0; i < 9; i++) {
    const [x, y, r] = [random() * w, h * (0.25 + random() * 0.65), 40 + random() * 62];
    const hole = blob(random, x, y, r);
    c.save();
    c.translate(4, 5);
    c.fillStyle = '#3a3430';
    c.fill(hole);
    c.restore();
    c.save();
    c.clip(hole);
    c.fillStyle = '#5c463c';
    c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    for (let row = -10; row < 10; row++) for (let k = -7; k < 7; k++) {
      c.fillStyle = ['#a8573c', '#b9654a', '#96492f', '#c07452'][Math.floor(random() * 4)] as string;
      c.fillRect(x + k * 34 + (row % 2) * 17, y + row * 17, 31, 14);
    }
    c.restore();
    c.strokeStyle = '#c9d0c2aa';
    c.lineWidth = 3;
    c.stroke(hole);
  }
  for (let i = 0; i < 7; i++) crack(c, random, random() * w, random() * h * 0.6, 160 + random() * 240, 1.5 + (random() - 0.5) * 2, 2.6);
  for (let i = 0; i < 12; i++) { // water has run down here
    const x = random() * w;
    const run = c.createLinearGradient(0, 0, 0, h * (0.3 + random() * 0.5));
    run.addColorStop(0, '#3e463a66');
    run.addColorStop(1, '#3e463a00');
    c.fillStyle = run;
    c.fillRect(x, 0, 8 + random() * 34, h);
  }
});

/** Cream above, blue boards below, a chequered line between them. One tile is 6 m long. */
export const newWall = (high: number): THREE.CanvasTexture => canvasTexture(6 * M, high * M, (c, w, h) => {
  const random = seeded(5);
  const [low, line] = [h - 2.5 * M, 0.56 * M];
  const tone = c.createLinearGradient(0, 0, 0, low);
  tone.addColorStop(0, '#ffd98f');
  tone.addColorStop(1, '#fff0cc');
  c.fillStyle = tone;
  c.fillRect(0, 0, w, low);
  for (let i = 0; i < 500; i++) {
    c.fillStyle = random() < 0.5 ? '#ffffff1c' : '#c98a3a12';
    c.fillRect(random() * w, random() * low, 20 + random() * 60, 2);
  }
  const boards = 12;
  for (let i = 0; i < boards; i++) {
    const wide = w / boards;
    c.fillStyle = ['#2b74c8', '#2f7ad0', '#286cbd'][Math.floor(random() * 3)] as string;
    c.fillRect(i * wide, low, wide, h - low);
    c.fillStyle = '#ffffff2e';
    c.fillRect(i * wide + 2, low, 3, h - low);
    c.fillStyle = '#123a70';
    c.fillRect((i + 1) * wide - 3, low, 3, h - low);
  }
  const cell = line / 2;
  for (let row = 0; row < 2; row++) for (let k = 0; k * cell < w; k++) {
    c.fillStyle = (k + row) % 2 ? '#26222c' : '#fff8ea';
    c.fillRect(k * cell, low - line + row * cell, cell, cell);
  }
  c.fillStyle = '#e8322b';
  c.fillRect(0, low - line - 9, w, 9);
  c.fillRect(0, low, w, 9);
  c.fillStyle = '#7a3f18';
  c.fillRect(0, h - 22, w, 22);
  c.fillStyle = '#b5682c';
  c.fillRect(0, h - 22, w, 5);
});

/** Concrete with cracks, oil and a few tiles that have survived. */
export const oldFloor = (long: number, deep: number): THREE.CanvasTexture => canvasTexture(long * M, deep * M, (c, w, h) => {
  const random = seeded(41);
  c.fillStyle = '#7f7d86';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) cloud(c, random() * w, random() * h, 50 + random() * 170, random() < 0.5 ? '#a9a6ac24' : '#3c3a4626');
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = random() < 0.5 ? '#ffffff14' : '#1c1a2418';
    c.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 3);
  }
  const tile = 1.5 * M;
  for (let x = 0; x < w; x += tile) for (let y = 0; y < h; y += tile) {
    if (random() > 0.16) continue;
    c.save();
    c.translate(x + tile / 2, y + tile / 2);
    c.rotate((random() - 0.5) * 0.3);
    c.fillStyle = '#2a2832';
    c.fillRect(-tile / 2 + 5, -tile / 2 + 6, tile - 5, tile - 5);
    c.fillStyle = (x + y) / tile % 2 ? '#b8ab92' : '#59607a';
    c.fillRect(-tile / 2 + 3, -tile / 2 + 3, tile - 8, tile - 8);
    c.restore();
  }
  for (let i = 0; i < 8; i++) crack(c, random, random() * w, random() * h, 260 + random() * 420, random() * 6.3, 3.4);
  for (const [x, y, r] of [[0.42, 0.44, 150], [0.47, 0.5, 90], [0.72, 0.7, 80], [0.2, 0.75, 60]] as const) {
    cloud(c, x * w, y * h, r, '#14121ce0');
    cloud(c, x * w + r * 0.3, y * h - r * 0.2, r * 0.6, '#14121cd0');
  }
});

/** Two tiles by two, 3 m. */
export const newFloor = (): THREE.CanvasTexture => canvasTexture(256, 256, (c) => {
  for (const x of [0, 1]) for (const y of [0, 1]) {
    const light = (x + y) % 2 === 0;
    c.fillStyle = light ? '#e2d3b6' : '#26406f';
    c.fillRect(x * 128, y * 128, 128, 128);
    c.fillStyle = light ? '#f7ebd2' : '#345690';
    c.fillRect(x * 128 + 4, y * 128 + 4, 118, 118);
    const shine = c.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128);
    shine.addColorStop(0, '#ffffff3c');
    shine.addColorStop(0.5, '#ffffff00');
    c.fillStyle = shine;
    c.fillRect(x * 128 + 4, y * 128 + 4, 118, 118);
  }
});

/** Hills under a blue sky, for the window. */
export const outside = (): THREE.CanvasTexture => canvasTexture(256, 192, (c, w, h) => {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#4fb4f5');
  sky.addColorStop(1, '#d8f3ff');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffff';
  for (const [x, y, r] of [[60, 50, 17], [80, 44, 22], [102, 52, 16], [186, 76, 12], [202, 72, 16], [220, 78, 11]] as const) c.fill(new Path2D(`M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`));
  for (const [y, tall, wave, color] of [[140, 16, 0.022, '#7cc95a'], [160, 13, 0.035, '#4fae48']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) c.lineTo(x, y + Math.sin(x * wave + y) * tall);
    c.lineTo(w, h);
    c.fill();
  }
});

/** The name, painted on the wall long ago. */
export const fadedName = (): THREE.CanvasTexture => canvasTexture(512, 128, (c, w, h) => {
  const random = seeded(23);
  c.font = 'italic 800 78px Kanit, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#e8dcc0a0';
  c.fillText('TINY HAVOC', w / 2, h / 2 + 4, w - 20);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 240; i++) {
    c.fillStyle = `rgba(0,0,0,${0.3 + random() * 0.6})`;
    c.fillRect(random() * w, random() * h, 2 + random() * 26, 1 + random() * 5);
  }
});

/** Water of the aquarium with light from above. */
export const water = (): THREE.CanvasTexture => canvasTexture(256, 128, (c, w, h) => {
  const deep = c.createLinearGradient(0, 0, 0, h);
  deep.addColorStop(0, '#a8f4ff');
  deep.addColorStop(0.35, '#3cc4f0');
  deep.addColorStop(1, '#1c6fc8');
  c.fillStyle = deep;
  c.fillRect(0, 0, w, h);
  const random = seeded(9);
  for (let i = 0; i < 7; i++) {
    const [x, wide] = [random() * w, 8 + random() * 20];
    const ray = c.createLinearGradient(0, 0, 0, h * 0.9);
    ray.addColorStop(0, '#ffffff5c');
    ray.addColorStop(1, '#ffffff00');
    c.fillStyle = ray;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + wide, 0);
    c.lineTo(x + wide * 1.9 - 24, h);
    c.lineTo(x - 34, h);
    c.fill();
  }
});
