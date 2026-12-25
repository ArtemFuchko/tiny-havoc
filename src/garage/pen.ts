// A tiny drawing language for stickers. A picture is a list of parts in a square of 100 by 100, y grows downwards.
// Every part gets a dark outline by itself, so all stickers look as if one hand had drawn them.
export type Part = readonly [color: string, path: string, width?: number, flip?: boolean] | Word;
/** Letters: `turn` in degrees. */
interface Word { text: string; color: string; x: number; y: number; size: number; turn: number }

export const K = '#221c26';
export const W = '#fffaf0';
export const RD = '#e0312b';
export const OR = '#ff8a1c';
export const YE = '#ffd02e';
export const GR = '#43b852';
export const DG = '#1f7d3c';
export const BL = '#2f8df0';
export const NV = '#26407f';
export const SK = '#86d3ff';
export const PU = '#8b45e0';
export const PK = '#ff70ae';
export const BR = '#a4632f';
export const DB = '#6b3a1c';
export const GY = '#9aa0b0';
export const DK = '#4b4a5a';
export const ST = '#c6ccd9';
export const GO = '#f2b21f';
export const TN = '#f2c88e';

const f = (v: number): string => String(Math.round(v * 10) / 10);
const at = (points: readonly number[]): string => points.reduce((all, v, i) => `${all}${i % 2 ? ' ' : i ? 'L' : 'M'}${f(v)}`, '');

/** Closed shape through points: x, y, x, y... */
export const P = (...points: number[]): string => `${at(points)}Z`;
/** Open line through points. */
export const L = (...points: number[]): string => at(points);
/** Ellipse, `turn` in degrees. */
export function E(x: number, y: number, rx: number, ry = rx, turn = 0): string {
  const a = (turn * Math.PI) / 180;
  const [dx, dy] = [Math.cos(a) * rx, Math.sin(a) * rx];
  return `M${f(x - dx)} ${f(y - dy)}A${rx} ${ry} ${turn} 1 1 ${f(x + dx)} ${f(y + dy)}A${rx} ${ry} ${turn} 1 1 ${f(x - dx)} ${f(y - dy)}Z`;
}
/** Rectangle with round corners. */
export const R = (x: number, y: number, w: number, h: number, r = 0): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
/** Star or burst: `n` rays from `inner` to `outer`. */
export function S(x: number, y: number, outer: number, inner: number, n: number, turn = 0): string {
  const points: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n + (turn * Math.PI) / 180;
    const r = i % 2 ? inner : outer;
    points.push(x + Math.sin(a) * r, y - Math.cos(a) * r);
  }
  return P(...points);
}
/** Heart with its middle at x, y. */
export const H = (x: number, y: number, s: number): string =>
  `M${f(x)} ${f(y + s * 0.9)}C${f(x - s * 1.5)} ${f(y - s * 0.1)} ${f(x - s * 0.95)} ${f(y - s * 1.15)} ${f(x)} ${f(y - s * 0.42)}C${f(x + s * 0.95)} ${f(y - s * 1.15)} ${f(x + s * 1.5)} ${f(y - s * 0.1)} ${f(x)} ${f(y + s * 0.9)}Z`;
export const T = (text: string, color: string, x: number, y: number, size: number, turn = 0): Word => ({ text, color, x, y, size, turn });
/** The same parts on the left and on the right side. */
export const both = (...parts: Part[]): Part[] => parts.flatMap((part) => ('text' in part ? [part] : [part, [part[0], part[1], part[2], true] as Part]));
/** Two happy eyes and a smile. */
export const face = (x: number, y: number, s: number): Part[] => [
  [K, E(x - s, y, s * 0.24, s * 0.34), 0], [K, E(x + s, y, s * 0.24, s * 0.34), 0], [W, E(x - s * 0.92, y - s * 0.12, s * 0.09), 0], [W, E(x + s * 1.08, y - s * 0.12, s * 0.09), 0],
  [K, `M${f(x - s * 0.42)} ${f(y + s * 0.36)}Q${f(x)} ${f(y + s * 0.95)} ${f(x + s * 0.42)} ${f(y + s * 0.36)}`, s * 0.16], [PK, E(x - s * 1.45, y + s * 0.45, s * 0.26, s * 0.17), 0], [PK, E(x + s * 1.45, y + s * 0.45, s * 0.26, s * 0.17), 0],
];

const LINE = 3.4;

/** Draws a picture into a canvas whose units already are the 100 by 100 square. */
export function draw(c: CanvasRenderingContext2D, parts: readonly Part[]): void {
  c.lineJoin = c.lineCap = 'round';
  for (const part of parts) {
    c.save();
    if ('text' in part) {
      c.translate(part.x, part.y);
      c.rotate((part.turn * Math.PI) / 180);
      c.font = `italic 800 ${part.size}px Kanit, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.strokeStyle = K;
      c.lineWidth = Math.min(LINE * 2.2, part.size * 0.22);
      c.strokeText(part.text, 0, 0);
      c.fillStyle = part.color;
      c.fillText(part.text, 0, 0);
      c.restore();
      continue;
    }
    const [color, d, width, flip] = part;
    if (flip) {
      c.translate(100, 0);
      c.scale(-1, 1);
    }
    const path = new Path2D(d);
    if (width === undefined || width === 0) {
      c.fillStyle = color;
      c.fill(path);
      c.strokeStyle = K;
      c.lineWidth = LINE;
      if (width === undefined) c.stroke(path);
    } else {
      if (width < 0) {
        c.strokeStyle = K;
        c.lineWidth = LINE * 2 - width;
        c.stroke(path);
      }
      c.strokeStyle = color;
      c.lineWidth = Math.abs(width);
      c.stroke(path);
    }
    c.restore();
  }
}
