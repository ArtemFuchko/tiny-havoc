import { E, P, S } from '../../garage/pen';

// Outlines of interface parts. Every car cuts them in its own way, so a button looks like a piece of its body.
export type Cut = 'slant' | 'iron' | 'hex' | 'tyre' | 'plank' | 'candy' | 'can' | 'crate';

const TAU = Math.PI * 2;
/** Rounds the corners of a polygon: every corner is cut by up to `r` and bent. */
export function rounded(points: readonly (readonly [number, number])[], r: number): string {
  const n = points.length;
  return `${points.map(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n] as readonly [number, number];
    const [nx, ny] = points[(i + 1) % n] as readonly [number, number];
    const step = (tx: number, ty: number): string => {
      const long = Math.hypot(tx - x, ty - y);
      const k = Math.min(0.5, r / long);
      return `${(x + (tx - x) * k).toFixed(1)} ${(y + (ty - y) * k).toFixed(1)}`;
    };
    return `${i ? 'L' : 'M'}${step(px, py)}Q${x} ${y} ${step(nx, ny)}`;
  }).join('')}Z`;
}

/** Round button in a square of 100. */
export function roundShape(cut: Cut): string {
  switch (cut) {
    case 'slant': return rounded([[24, 6], [94, 6], [76, 94], [6, 94]], 18);
    case 'iron': return P(32, 5, 70, 7, 94, 30, 93, 68, 70, 93, 30, 95, 6, 70, 7, 31);
    case 'hex': return rounded([[50, 3], [92, 26], [92, 74], [50, 97], [8, 74], [8, 26]], 6);
    case 'tyre': return S(50, 50, 48, 43.5, 22);
    case 'plank': return E(50, 50, 45);
    case 'candy': {
      const bumps = 9;
      let path = '';
      for (let i = 0; i <= bumps; i++) {
        const a = (i / bumps) * TAU;
        const [x, y] = [50 + Math.sin(a) * 41, 50 - Math.cos(a) * 41];
        path += i ? `A15.5 15.5 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x} ${y}`;
      }
      return `${path}Z`;
    }
    case 'can': return rounded([[14, 6], [86, 6], [94, 14], [94, 86], [86, 94], [14, 94], [6, 86], [6, 14]], 7);
    case 'crate': return rounded([[6, 6], [94, 6], [94, 94], [6, 94]], 16);
  }
}

const ARROW: readonly (readonly [number, number])[] = [[4, 50], [50, 5], [62, 17], [62, 28], [96, 28], [96, 72], [62, 72], [62, 83], [50, 95]];
const CORNER: Record<Cut, number> = { slant: 9, iron: 1.5, hex: 3, tyre: 8, plank: 5, candy: 16, can: 6, crate: 8 };
/** Steering button that points to the left. */
export const arrowShape = (cut: Cut): string => rounded(ARROW, CORNER[cut]);

/** Long button, `w` by `h`. */
export function barShape(cut: Cut, w: number, h: number): string {
  const r = h * 0.2;
  switch (cut) {
    case 'slant': return rounded([[h * 0.22, 4], [w - 4, 4], [w - h * 0.22, h - 4], [4, h - 4]], r);
    case 'iron': return P(h * 0.2, 5, w * 0.5, 3, w - h * 0.22, 6, w - 4, h * 0.3, w - 6, h * 0.74, w - h * 0.2, h - 5, w * 0.45, h - 3, h * 0.18, h - 6, 4, h * 0.7, 6, h * 0.28);
    case 'hex': return rounded([[h * 0.26, 4], [w - h * 0.26, 4], [w - 4, h / 2], [w - h * 0.26, h - 4], [h * 0.26, h - 4], [4, h / 2]], 5);
    case 'plank': return P(5, 7, w * 0.3, 4, w * 0.7, 6, w - 6, 4, w - 3, h * 0.24, w - 9, h * 0.36, w - 3, h * 0.62, w - 6, h - 6, w * 0.6, h - 3, w * 0.25, h - 6, 6, h - 4, 3, h * 0.7, 9, h * 0.52, 4, h * 0.3);
    case 'candy': return rounded([[4, 4], [w - 4, 4], [w - 4, h - 4], [4, h - 4]], h * 0.48);
    case 'can': return rounded([[h * 0.12, 4], [w - h * 0.12, 4], [w - 4, h * 0.12], [w - 4, h - h * 0.12], [w - h * 0.12, h - 4], [h * 0.12, h - 4], [4, h - h * 0.12], [4, h * 0.12]], 6);
    default: return rounded([[4, 4], [w - 4, 4], [w - 4, h - 4], [4, h - 4]], r);
  }
}
