import * as THREE from 'three';
import { canvasTexture, seeded } from '../maps/textures';
import { PAINT_AREA } from './shapes';

// Makes bodywork look like a real painted toy: panel gaps, bolts, brush strokes, scratches and dirt.
type Ctx = CanvasRenderingContext2D;
type Line = readonly (readonly [number, number])[];
const L = PAINT_AREA.length;

const HOOD: Line = [[0.72, -0.6], [2.02, -0.52], [2.02, 0.52], [0.72, 0.6], [0.72, -0.6]];
const TRUNK: Line = [[-1.72, -0.66], [-2.14, -0.62], [-2.14, 0.62], [-1.72, 0.66]];
const DOOR: Line = [[-0.62, 0.36], [0.44, 0.36], [0.56, 1.14], [-0.74, 1.14], [-0.62, 0.36]];
const FENDER: Line = [[0.6, 0.5], [0.76, 1.14]];
const TAIL: Line = [[-2.0, 0.55], [-1.96, 1.2]];

function seam(c: Ctx, points: Line, color: string, width: number): void {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
}

/** Dark gap with a light edge next to it reads as a pressed panel. */
function panel(c: Ctx, points: Line): void {
  seam(c, points.map(([x, y]) => [x + 0.018, y + 0.018] as const), 'rgba(255,255,255,.34)', 0.02);
  seam(c, points, 'rgba(12,8,20,.72)', 0.026);
}

function strokes(c: Ctx, random: () => number, y0: number, y1: number): void {
  // Broad uneven tones, like hand-painted colour.
  for (let i = 0; i < 70; i++) {
    c.fillStyle = random() > 0.5 ? `rgba(255,255,255,${0.03 + random() * 0.07})` : `rgba(20,5,30,${0.03 + random() * 0.08})`;
    const x = (random() - 0.5) * L;
    const y = y0 + random() * (y1 - y0);
    const w = 0.2 + random() * 0.9;
    const h = 0.03 + random() * 0.13;
    const skew = (random() - 0.5) * 0.12;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y + skew);
    c.lineTo(x + w * 0.93, y + h + skew);
    c.lineTo(x + w * 0.06, y + h);
    c.fill();
  }
  // Fine scratches: a light cut with a dark lower edge.
  for (let i = 0; i < 34; i++) {
    const x = (random() - 0.5) * L;
    const y = y0 + random() * (y1 - y0);
    const dx = 0.08 + random() * 0.26;
    const dy = (random() - 0.5) * 0.12;
    seam(c, [[x, y - 0.008], [x + dx, y + dy - 0.008]], 'rgba(15,8,20,.3)', 0.01);
    seam(c, [[x, y], [x + dx, y + dy]], 'rgba(255,255,255,.42)', 0.008);
  }
}

function bolts(c: Ctx, places: Line): void {
  for (const [x, y] of places) {
    for (const [color, r, d] of [['rgba(12,8,20,.7)', 0.034, 0], ['rgba(255,255,255,.55)', 0.02, 0.007]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x + d, y + d, r, 0, Math.PI * 2);
      c.fill();
    }
  }
}

export function weatherTop(c: Ctx): void {
  strokes(c, seeded(17), -PAINT_AREA.width / 2, PAINT_AREA.width / 2);
  panel(c, HOOD);
  panel(c, TRUNK);
  bolts(c, [[0.84, -0.68], [0.84, 0.68], [1.94, -0.62], [1.94, 0.62], [-1.62, -0.74], [-1.62, 0.74]]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) seam(c, [[0.86 + i * 0.09, s * 0.34], [0.86 + i * 0.09, s * 0.52]], 'rgba(12,8,20,.6)', 0.03); // vents
}

export function weatherSide(c: Ctx, seed: number): void {
  strokes(c, seeded(seed), 0.2, 1.5);
  [DOOR, FENDER, TAIL].forEach((line) => panel(c, line));
  bolts(c, [[-0.86, 0.46], [0.7, 0.46]]);
  // Road dirt thickens towards the ground.
  const dirt = c.createLinearGradient(0, 0.2, 0, 0.72);
  dirt.addColorStop(0, 'rgba(52,38,30,.62)');
  dirt.addColorStop(1, 'rgba(52,38,30,0)');
  c.fillStyle = dirt;
  c.fillRect(-L / 2, 0, L, 0.72);
  const random = seeded(seed + 5);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = `rgba(60,44,34,${0.15 + random() * 0.3})`;
    c.beginPath();
    c.ellipse((random() - 0.5) * L, 0.24 + random() ** 2 * 0.6, 0.02 + random() * 0.05, 0.01 + random() * 0.022, 0.3, 0, Math.PI * 2);
    c.fill();
  }
}

function grain(low: number, count: number, scratches: number, seed: number): THREE.CanvasTexture {
  return canvasTexture(256, 256, (c, w, h) => {
    const random = seeded(seed);
    c.fillStyle = '#f4f4f4';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const v = Math.round(low + random() * (255 - low));
      c.fillStyle = `rgba(${v},${v},${v},.4)`;
      c.fillRect(random() * w, random() * h, 3 + random() * 38, 2 + random() * 9);
    }
    c.lineWidth = 1.4;
    for (let i = 0; i < scratches; i++) {
      const x = random() * w;
      const y = random() * h;
      c.strokeStyle = random() > 0.4 ? 'rgba(255,255,255,.9)' : 'rgba(40,30,45,.4)';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 8 + random() * 34, y + (random() - 0.5) * 16);
      c.stroke();
    }
  });
}

/** Greyscale textures multiplied with a plain colour. */
export const paintGrain = grain(150, 260, 26, 61);
export const plasticGrain = grain(110, 520, 30, 67);
export const metalGrain = grain(120, 420, 46, 71);
