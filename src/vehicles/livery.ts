import * as THREE from 'three';
import { touchMode } from '../core/input';
import type { Look } from '../garage/profile';
import { stickerImage, type StickerId } from '../garage/stickers';
import { weatherSide, weatherTop } from './paintwork';
import { PAINT_AREA } from './shapes';
import type { CarSpec, Livery } from './specs';

// Paint job drawn in metres on three strips: from above, right side, left side. The nose points to +x.
const SIZE = touchMode ? 768 : 1024;
const STRIP = SIZE / 2;
type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, base: string) => void;

function polygon(c: Ctx, points: readonly (readonly [number, number])[]): void {
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
const band = (c: Ctx, x0: number, x1: number, y0: number, y1: number): void => c.fillRect(x0, y0, x1 - x0, y1 - y0);
const mirrored = (draw: (s: number) => void): void => [-1, 1].forEach(draw);
const twinStripes = (c: Ctx, inner: number, outer: number): void => mirrored((s) => band(c, -3, 3, Math.min(s * inner, s * outer), Math.max(s * inner, s * outer)));

/** Lighter or darker tone of the same paint, judged the way the eye sees it. */
const shade = (color: string, light: number): string => {
  const tone = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  return `#${new THREE.Color().setHSL(tone.h, tone.s, Math.min(0.95, Math.max(0.05, tone.l + light)), THREE.SRGBColorSpace).getHexString()}`;
};

/** Sticker on the hood: the player's choice or the factory one. */
export const hoodSticker = (spec: CarSpec, look: Look): StickerId | null => (look.hood === undefined ? spec.sticker : look.hood);

function camo(c: Ctx, base: string): void {
  [0.1, -0.09, -0.15, 0.15].forEach((light, layer) => {
    c.fillStyle = shade(base, light);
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

/** The pattern belongs to the car and stays the same whatever colour the player picks. */
const JOBS: Record<Livery, { top: Draw; side: Draw }> = {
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
    side(c) { band(c, -3, 3, 0, 0.92); c.fillStyle = '#e8a11c'; polygon(c, [[-1.2, 1.12], [-0.8, 1.12], [-1, 1.4]]); },
  },
  nightrider: {
    top(c) { mirrored((s) => polygon(c, [[2.3, s * 0.2], [1.2, s * 0.62], [1.1, s * 0.56], [2.0, s * 0.18]])); c.fillStyle = '#1d1730'; polygon(c, [[1.9, 0], [1, -0.3], [-3, -0.22], [-3, 0.22], [1, 0.3]]); },
    side(c, base) { band(c, -3, 3, 0.34, 0.4); c.fillStyle = shade(base, -0.14); polygon(c, [[-1, 0.4], [0.9, 0.4], [0.3, 0.75], [-0.9, 0.7]]); },
  },
  drifter: {
    top(c) { c.fillStyle = '#26252b'; polygon(c, [[2.2, -0.16], [0.7, -0.5], [0.7, 0.5], [2.2, 0.16]]); band(c, -3, -1.2, -0.3, 0.3); c.fillStyle = '#ff7a10'; mirrored((s) => polygon(c, [[2.6, s * 0.3], [1.9, s * 0.62], [1.7, s * 0.55], [2.3, s * 0.2]])); band(c, -3, -1.9, -2, 2); },
    side(c) { polygon(c, [[-1.0, 0.3], [0.6, 0.3], [-0.2, 0.62], [-0.6, 1.2], [-1.2, 1.2]]); band(c, 0.6, 3, 0.24, 0.36); c.fillStyle = '#26252b'; polygon(c, [[-0.62, 1.2], [-0.5, 1.2], [-0.1, 0.62], [-0.22, 0.62]]); },
  },
  pirate: {
    top(c) { twinStripes(c, 0.7, 0.8); band(c, -1.1, 0, -0.1, 0.1); },
    side(c, base) { c.fillStyle = shade(base, -0.12); band(c, -3, 3, 0, 0.44); },
  },
  cute: {
    top(c) { twinStripes(c, 0.09, 0.3); },
    side(c, base) { c.fillStyle = shade(base, 0.14); band(c, -3, 3, 0.36, 0.44); },
  },
  rebel: {
    top(c) { mirrored((s) => { polygon(c, [[2.6, s * 0.5], [1.2, s * 0.78], [0.9, s * 0.7], [1.7, s * 0.4]]); polygon(c, [[-0.9, s * 0.2], [-3, s * 0.36], [-3, s * 0.5]]); }); c.fillStyle = '#c9c4c0'; mirrored((s) => polygon(c, [[1.5, s * 0.16], [0.8, s * 0.36], [0.95, s * 0.2]])); },
    side(c) { polygon(c, [[-1.0, 0.26], [0.95, 0.26], [0.4, 0.44], [-0.3, 0.5], [-0.8, 1.15], [-1.1, 1.1]]); },
  },
  military: {
    top: camo,
    side(c, base) { c.translate(0, 1); camo(c, base); c.translate(0, -1); },
  },
};

const HOOD_SPOT = { x: 1.42, size: 1.12 };
const DOOR_SPOT = { x: -0.1, y: 0.73, size: 0.74 };

export function paintLivery(spec: CarSpec, look: Look): THREE.CanvasTexture {
  const base = look.paint ?? spec.color;
  const hood = hoodSticker(spec, look);
  const doors = look.doors === undefined ? spec.sticker : look.doors;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = STRIP * 3;
  const c = canvas.getContext('2d') as Ctx;
  const strip = (row: number, draw: () => void): void => {
    c.save();
    c.beginPath();
    c.rect(0, row * STRIP, SIZE, STRIP);
    c.clip();
    c.fillStyle = base;
    c.fillRect(0, row * STRIP, SIZE, STRIP);
    c.fillStyle = spec.accent;
    draw();
    c.restore();
  };
  const stick = (id: StickerId | null, x: number, y: number, size: number, turn: () => void): void => {
    if (!id) return;
    c.save();
    c.translate(x, y);
    turn();
    c.drawImage(stickerImage(id), -size / 2, -size / 2, size, size);
    c.restore();
  };
  strip(0, () => {
    c.translate(SIZE / 2, STRIP / 2);
    c.scale(SIZE / PAINT_AREA.length, STRIP / PAINT_AREA.width);
    JOBS[spec.livery].top(c, base);
    stick(hood, HOOD_SPOT.x, 0, HOOD_SPOT.size, () => c.rotate(Math.PI / 2)); // upright for the chase camera
    weatherTop(c);
  });
  [1, 2].forEach((row) => strip(row, () => {
    c.translate(SIZE / 2, (row + 1) * STRIP);
    c.scale(SIZE / PAINT_AREA.length, -STRIP / PAINT_AREA.height);
    JOBS[spec.livery].side(c, base);
    stick(doors, DOOR_SPOT.x, DOOR_SPOT.y + spec.lift, DOOR_SPOT.size, () => c.scale(row === 1 ? 1 : -1, -1));
    c.translate(0, spec.lift);
    weatherSide(c, row * 31);
  }));
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
