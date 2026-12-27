import * as THREE from 'three';
import { renderer } from '../core/renderer';

type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** Small repeatable pseudo-random sequence, so the map looks the same every time. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function canvasTexture(w: number, h: number, paint: Paint): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d') as CanvasRenderingContext2D, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

/** Blurs a picture by making it small and large again in steps of two. Safari does not know `filter` of a canvas: there it does nothing at all. */
function soften(picture: HTMLCanvasElement, radius: number): HTMLCanvasElement {
  let [from, w, h] = [picture, picture.width, picture.height];
  const scale = (by: number): void => {
    const to = document.createElement('canvas');
    Object.assign(to, { width: Math.ceil(w * by), height: Math.ceil(h * by) });
    (to.getContext('2d') as CanvasRenderingContext2D).drawImage(from, 0, 0, w, h, 0, 0, w * by, h * by);
    [from, w, h] = [to, w * by, h * by];
  };
  const steps = Math.max(1, Math.round(Math.log2(radius * 1.6)));
  for (let i = 0; i < steps; i++) scale(0.5);
  for (let i = 0; i < steps; i++) scale(2);
  return from;
}

/** Paints on a layer of its own and blurs it once. A blur on every stroke would take a phone many seconds. */
export function blurred(c: CanvasRenderingContext2D, radius: number, paint: (layer: CanvasRenderingContext2D, pad: number) => void): void {
  const pad = Math.ceil(radius * 3); // room around the picture, so its edges fit together when it is repeated
  const layer = document.createElement('canvas');
  Object.assign(layer, { width: c.canvas.width + pad * 2, height: c.canvas.height + pad * 2 });
  const l = layer.getContext('2d') as CanvasRenderingContext2D;
  l.translate(pad, pad);
  paint(l, pad);
  c.drawImage(soften(layer, radius), -pad, -pad);
}

export const checkers = (columns: number, rows: number): THREE.CanvasTexture => canvasTexture(columns * 32, rows * 32, (c) => {
  for (let x = 0; x < columns; x++) {
    for (let y = 0; y < rows; y++) {
      c.fillStyle = (x + y) % 2 ? '#17171b' : '#f5f2ec';
      c.fillRect(x * 32, y * 32, 32, 32);
    }
  }
});

/** Soft round light for sprites. */
export const glowTexture = (): THREE.CanvasTexture => canvasTexture(128, 128, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
});

/** Blurred dark patch under a car. */
export const contactTexture = (): THREE.CanvasTexture => canvasTexture(128, 80, (c, w, h) => {
  blurred(c, 8, (layer) => {
    layer.fillStyle = '#100e16';
    layer.fillRect(16, 14, w - 32, h - 28);
  });
});
