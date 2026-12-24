import * as THREE from 'three';
import type { CarSpec, Livery } from './specs';

// Paint job drawn on a canvas and projected onto the car from above. Nose points right.
const W = 1024;
const H = 592;
type Ctx = CanvasRenderingContext2D;

function polygon(c: Ctx, points: readonly (readonly [number, number])[]): void {
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}

function heart(c: Ctx, x: number, y: number, s: number): void {
  c.beginPath();
  c.moveTo(x - s, y);
  c.bezierCurveTo(x - s * 0.2, y - s * 1.1, x + s * 1.2, y - s * 0.9, x + s * 0.45, y);
  c.bezierCurveTo(x + s * 1.2, y + s * 0.9, x - s * 0.2, y + s * 1.1, x - s, y);
  c.fill();
}

function skull(c: Ctx, x: number, y: number, base: string): void {
  c.save();
  c.translate(x, y);
  c.lineWidth = 20;
  c.lineCap = 'round';
  c.strokeStyle = c.fillStyle;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(-75, -90 * s);
    c.lineTo(45, 90 * s);
    c.stroke();
  }
  c.beginPath();
  c.arc(18, 0, 58, 0, Math.PI * 2);
  c.fill();
  c.fillRect(-58, -32, 50, 64);
  c.fillStyle = base;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(12, 23 * s, 15, 0, Math.PI * 2);
    c.fill();
    c.fillRect(-60, 11 * s - 3, 26, 6);
  }
  c.restore();
}

const PAINTERS: Record<Livery, (c: Ctx, spec: CarSpec) => void> = {
  stripes(c) {
    c.fillRect(0, H / 2 - 68, W, 50);
    c.fillRect(0, H / 2 + 18, W, 50);
  },
  number(c, { color }) {
    polygon(c, [[W, 0], [905, 0], [830, H / 2], [905, H], [W, H]]);
    c.fillRect(0, 0, 90, H);
    c.fillRect(0, 88, W, 16);
    c.fillRect(0, H - 104, W, 16);
    c.beginPath();
    c.arc(455, H / 2, 92, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = color;
    c.translate(455, H / 2);
    c.rotate(Math.PI / 2);
    c.font = '900 150px Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('7', 0, 8);
  },
  hood(c) {
    polygon(c, [[640, H / 2 - 120], [960, H / 2 - 78], [960, H / 2 + 78], [640, H / 2 + 120]]);
    c.fillRect(0, H / 2 - 120, 190, 240);
    c.fillRect(0, 70, W, 14);
    c.fillRect(0, H - 84, W, 14);
  },
  panels(c) {
    c.fillRect(690, H / 2 - 130, 190, 260);
    c.fillRect(0, 60, W, 30);
    c.fillRect(0, H - 90, W, 30);
  },
  neon(c) {
    for (const s of [-1, 1]) {
      c.lineWidth = 13;
      c.strokeStyle = c.fillStyle;
      c.beginPath();
      c.moveTo(0, H / 2 + 200 * s);
      c.lineTo(620, H / 2 + 200 * s);
      c.lineTo(760, H / 2 + 60 * s);
      c.lineTo(W, H / 2 + 24 * s);
      c.stroke();
    }
  },
  slash(c) {
    polygon(c, [[W, 0], [820, 0], [520, H], [W, H]]);
    polygon(c, [[740, 0], [690, 0], [390, H], [440, H]]);
    c.fillStyle = '#20242a';
    polygon(c, [[650, 0], [625, 0], [325, H], [350, H]]);
    c.fillRect(0, 0, 80, H);
  },
  skull(c, { color }) {
    c.fillRect(0, 58, W, 18);
    c.fillRect(0, H - 76, W, 18);
    c.fillStyle = '#fbf5e2';
    skull(c, 810, H / 2, color);
  },
  hearts(c) {
    heart(c, 800, H / 2, 82);
    heart(c, 455, H / 2, 66);
    for (const s of [-1, 1]) {
      heart(c, 660, H / 2 + 200 * s, 30);
      heart(c, 230, H / 2 + 190 * s, 36);
    }
    c.fillRect(0, H / 2 - 40, 130, 80);
  },
  flames(c) {
    const tongues = (reach: number): void => {
      c.beginPath();
      c.moveTo(W, 0);
      for (let i = 0; i <= 6; i++) {
        const y = (i / 6) * H;
        c.lineTo(W - 110, y);
        if (i < 6) c.quadraticCurveTo(W - 180, y + H / 12, W - reach * (i % 2 ? 0.75 : 1), y + H / 12);
      }
      c.lineTo(W, H);
      c.fill();
    };
    tongues(460);
    c.fillStyle = '#ffb52e';
    tongues(215);
  },
  camo(c) {
    const blobs: readonly [string, number][] = [['#475427', 3], ['#94905a', 11], ['#2f3a20', 23]];
    for (const [color, seed] of blobs) {
      c.fillStyle = color;
      for (let i = 0; i < 15; i++) {
        c.beginPath();
        c.ellipse((i * 197 + seed * 83) % W, (i * 131 + seed * 47) % H, 50 + ((i * 37 + seed) % 55), 26 + ((i * 23) % 26), i * 1.3, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = '#f0ead0';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 28 : 70;
      c.lineTo(800 + Math.cos((i * Math.PI) / 5) * r, H / 2 + Math.sin((i * Math.PI) / 5) * r);
    }
    c.fill();
  },
};

export function paintLivery(spec: CarSpec): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d') as Ctx;
  c.fillStyle = spec.color;
  c.fillRect(0, 0, W, H);
  c.fillStyle = spec.accent;
  PAINTERS[spec.livery](c, spec);
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
