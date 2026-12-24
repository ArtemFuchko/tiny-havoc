import * as THREE from 'three';
import { PAINT_AREA } from './shapes';
import type { CarSpec, Livery } from './specs';

// Paint job drawn in metres on a two-part canvas: the car from above and from the side. The nose points to +x.
const SIZE = 1024;
type Ctx = CanvasRenderingContext2D;
interface Job { top: (c: Ctx, spec: CarSpec) => void; side: (c: Ctx, spec: CarSpec) => void }

function polygon(c: Ctx, points: readonly (readonly [number, number])[]): void {
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
const band = (c: Ctx, x0: number, x1: number, y0: number, y1: number): void => c.fillRect(x0, y0, x1 - x0, y1 - y0);
const mirrored = (draw: (s: number) => void): void => [-1, 1].forEach(draw);
const twinStripes = (c: Ctx, inner: number, outer: number): void => mirrored((s) => band(c, -3, 3, Math.min(s * inner, s * outer), Math.max(s * inner, s * outer)));

/** `up` is the direction the top of the picture looks to, in radians. */
function stamp(c: Ctx, x: number, y: number, size: number, up: number, draw: (c: Ctx) => void): void {
  c.save();
  c.translate(x, y);
  c.rotate(up - Math.PI / 2);
  c.scale(size, size);
  draw(c);
  c.restore();
}

function heart(c: Ctx): void {
  c.beginPath();
  c.moveTo(0, -1);
  c.bezierCurveTo(-1.5, 0.1, -1, 1.1, 0, 0.45);
  c.bezierCurveTo(1, 1.1, 1.5, 0.1, 0, -1);
  c.fill();
}

const skull = (hole: string) => (c: Ctx): void => {
  c.beginPath();
  c.ellipse(0, 0.25, 0.95, 0.78, 0, 0, Math.PI * 2);
  c.fill();
  band(c, -0.55, 0.55, -0.95, 0);
  c.fillStyle = hole;
  mirrored((s) => {
    c.beginPath();
    c.ellipse(s * 0.4, 0.12, 0.27, 0.31, 0, 0, Math.PI * 2);
    c.fill();
    band(c, s * 0.2 - 0.05, s * 0.2 + 0.05, -1, -0.6);
  });
  polygon(c, [[0, -0.12], [-0.13, -0.38], [0.13, -0.38]]);
};

function star(c: Ctx): void {
  polygon(c, Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 0.42 : 1;
    return [Math.sin((i * Math.PI) / 5) * r, Math.cos((i * Math.PI) / 5) * r] as const;
  }));
}

function camo(c: Ctx): void {
  ['#8f8b52', '#3d4a26', '#2b3320', '#a39b66'].forEach((color, layer) => {
    c.fillStyle = color;
    for (let i = 0; i < 15; i++) {
      const x = ((i * 1.93 + layer * 1.37) % 5.4) - 2.7;
      const y = ((i * 0.87 + layer * 0.53) % 2.8) - 1.4;
      polygon(c, [0, 1, 2, 3, 4, 5].map((k) => {
        const r = 0.2 + ((i * 7 + k * 5 + layer) % 6) * 0.055;
        return [x + Math.cos(k * 1.05) * r * 1.5, y + Math.sin(k * 1.05) * r] as const;
      }));
    }
  });
}

const FORWARD = 0;
const UP = Math.PI / 2;

const JOBS: Record<Livery, Job> = {
  speedster: {
    top: (c) => twinStripes(c, 0.09, 0.37),
    side(c) { c.fillStyle = '#c9ccd4'; band(c, -3, 3, 0, 0.4); },
  },
  racer: {
    top: (c) => twinStripes(c, 0.09, 0.33),
    side(c) { polygon(c, [[-1.0, 0.4], [-0.72, 0.4], [-0.1, 1.2], [-0.5, 1.2]]); polygon(c, [[-0.6, 0.4], [-0.46, 0.4], [0.14, 1.2], [0, 1.2]]); polygon(c, [[-0.6, 0.38], [0.95, 0.38], [0.8, 0.5], [-0.5, 0.5]]); },
  },
  bandit: {
    top(c) { twinStripes(c, 0.06, 0.42); },
    side(c) { band(c, -3, 3, 0, 0.42); polygon(c, [[-2.4, 0.98], [0.9, 0.86], [0.9, 0.78], [-2.4, 0.86]]); },
  },
  tank: {
    top(c) { polygon(c, [[0.75, -0.42], [1.7, -0.3], [1.7, 0.3], [0.75, 0.42]]); },
    side(c) { band(c, -3, 3, 0, 0.92); c.fillStyle = '#e8a11c'; polygon(c, [[-0.4, 1.12], [0, 1.12], [-0.2, 1.4]]); },
  },
  nightrider: {
    top(c) { mirrored((s) => polygon(c, [[2.3, s * 0.2], [1.2, s * 0.62], [1.1, s * 0.56], [2.0, s * 0.18]])); c.fillStyle = '#1d1730'; polygon(c, [[1.9, 0], [1, -0.3], [-3, -0.22], [-3, 0.22], [1, 0.3]]); },
    side(c) { band(c, -3, 3, 0.34, 0.4); c.fillStyle = '#3c0f86'; polygon(c, [[-1, 0.4], [0.9, 0.4], [0.3, 0.75], [-0.9, 0.7]]); },
  },
  drifter: {
    top(c) { c.fillStyle = '#26252b'; polygon(c, [[2.2, -0.16], [0.7, -0.5], [0.7, 0.5], [2.2, 0.16]]); band(c, -3, -1.2, -0.3, 0.3); c.fillStyle = '#ff7a10'; mirrored((s) => polygon(c, [[2.6, s * 0.3], [1.9, s * 0.62], [1.7, s * 0.55], [2.3, s * 0.2]])); band(c, -3, -1.9, -2, 2); },
    side(c) { polygon(c, [[-1.0, 0.3], [0.6, 0.3], [-0.2, 0.62], [-0.6, 1.2], [-1.2, 1.2]]); band(c, 0.6, 3, 0.24, 0.36); c.fillStyle = '#26252b'; polygon(c, [[-0.62, 1.2], [-0.5, 1.2], [-0.1, 0.62], [-0.22, 0.62]]); },
  },
  pirate: {
    top(c, spec) { twinStripes(c, 0.7, 0.8); stamp(c, 1.45, 0, 0.55, FORWARD, skull('#10343a')); c.fillStyle = spec.accent; band(c, -1.1, 0, -0.1, 0.1); },
    side(c) { stamp(c, -0.35, 0.72, 0.34, UP, skull('#10343a')); },
  },
  cute: {
    top(c) { twinStripes(c, 0.09, 0.3); c.fillStyle = '#ffffff'; stamp(c, 1.4, 0, 0.5, FORWARD, heart); },
    side(c) { stamp(c, -0.35, 0.68, 0.34, UP, heart); c.globalAlpha = 0.8; stamp(c, 0.32, 0.56, 0.17, UP, heart); },
  },
  rebel: {
    top(c) { mirrored((s) => { polygon(c, [[2.6, s * 0.5], [1.2, s * 0.78], [0.9, s * 0.7], [1.7, s * 0.4]]); polygon(c, [[-0.9, s * 0.2], [-3, s * 0.36], [-3, s * 0.5]]); }); c.fillStyle = '#c9c4c0'; mirrored((s) => polygon(c, [[1.5, s * 0.16], [0.8, s * 0.36], [0.95, s * 0.2]])); },
    side(c) { polygon(c, [[-1.0, 0.26], [0.95, 0.26], [0.4, 0.44], [-0.3, 0.5], [-0.8, 1.15], [-1.1, 1.1]]); },
  },
  military: {
    top(c) { camo(c); c.fillStyle = '#f3efdf'; stamp(c, 1.4, 0, 0.5, FORWARD, star); },
    side(c) { c.translate(0, 1); camo(c); },
  },
};

export function paintLivery(spec: CarSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext('2d') as Ctx;
  const half = SIZE / 2;
  const part = (top: number, draw: () => void): void => {
    c.save();
    c.beginPath();
    c.rect(0, top, SIZE, half);
    c.clip();
    c.fillStyle = spec.color;
    c.fillRect(0, top, SIZE, half);
    c.fillStyle = spec.accent;
    draw();
    c.restore();
  };
  part(0, () => {
    c.translate(half, half / 2);
    c.scale(SIZE / PAINT_AREA.length, half / PAINT_AREA.width);
    JOBS[spec.livery].top(c, spec);
  });
  part(half, () => {
    c.translate(half, SIZE);
    c.scale(SIZE / PAINT_AREA.length, -half / PAINT_AREA.height);
    JOBS[spec.livery].side(c, spec);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
