import { K } from '../../garage/pen';
import { seeded } from '../../maps/textures';

// Shared strokes for the frames that light up around the screen when the super is ready.
export type Ink = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

/** One frame in progress: everything stays near the edges, the road in the middle is never covered. */
export interface Sheet { c: Ink; w: number; h: number; random: () => number }
export type Painter = (sheet: Sheet) => void;

/** Light that comes from behind all four edges. */
export function glow({ c, w, h }: Sheet, color: string, depth: number, strength = 0.82): void {
  c.save();
  c.globalAlpha = strength;
  for (const [x0, y0, x1, y1] of [[0, 0, 0, depth], [0, h, 0, h - depth], [0, 0, depth * 1.25, 0], [w, 0, w - depth * 1.25, 0]] as const) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, color);
    g.addColorStop(0.35, `${color}88`);
    g.addColorStop(1, `${color}00`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  c.restore();
}

/** Calls `paint` at `n` places along the edges; the pen is moved there and looks inwards along +y. */
export function along(sheet: Sheet, n: number, paint: (i: number, side: 'top' | 'right' | 'bottom' | 'left') => void, sides: readonly ('top' | 'right' | 'bottom' | 'left')[] = ['top', 'right', 'bottom', 'left']): void {
  const { c, w, h, random } = sheet;
  const long = (side: string): number => (side === 'top' || side === 'bottom' ? w : h);
  const total = sides.reduce((sum, side) => sum + long(side), 0);
  let i = 0;
  for (const side of sides) {
    const count = Math.round((n * long(side)) / total);
    for (let k = 0; k < count; k++, i++) {
      const t = (k + 0.2 + random() * 0.6) / count;
      c.save();
      if (side === 'top') c.translate(t * w, 0);
      else if (side === 'bottom') c.translate(t * w, h);
      else c.translate(side === 'left' ? 0 : w, t * h);
      c.rotate({ top: 0, bottom: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[side]);
      paint(i, side);
      c.restore();
    }
  }
}

/** Calls `paint` in every corner, always as if it were the upper left one. */
export function corners({ c, w, h }: Sheet, paint: (upper: boolean) => void): void {
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    c.save();
    c.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h);
    c.scale(sx, sy);
    paint(sy > 0);
    c.restore();
  }
}

/** Filled shape with the ink line that everything in the game has. */
export function inked(c: Ink, path: Path2D, fill: string | CanvasGradient, line = 5): void {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = K;
  c.lineWidth = line * 2;
  c.stroke(path);
  c.fillStyle = fill;
  c.fill(path);
}

export function ellipse(x: number, y: number, rx: number, ry = rx, turn = 0): Path2D {
  const path = new Path2D();
  path.ellipse(x, y, rx, ry, turn, 0, TAU);
  return path;
}

export function paintSheet(painter: Painter, aspect: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.height = 540;
  canvas.width = Math.round(540 * aspect);
  painter({ c: canvas.getContext('2d') as Ink, w: canvas.width, h: canvas.height, random: seeded(31) });
  return canvas;
}
