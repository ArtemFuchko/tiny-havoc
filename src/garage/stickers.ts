export type StickerId = 'skull' | 'heart' | 'star' | 'seven' | 'bolt' | 'flame' | 'crown' | 'paw' | 'shark' | 'smile' | 'target' | 'clover';
type Ctx = CanvasRenderingContext2D;

export interface Sticker { id: StickerId; name: string; price: number; draw: (c: Ctx) => void }

// Every sticker is drawn in a square from -1 to 1 with y pointing up.
const TAU = Math.PI * 2;
const INK = '#221c26';

function shape(c: Ctx, color: string, points: readonly (readonly [number, number])[]): void {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
}
function oval(c: Ctx, color: string, x: number, y: number, rx: number, ry = rx, turn = 0): void {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}
const ray = (count: number, inner: number): (readonly [number, number])[] =>
  Array.from({ length: count * 2 }, (_, i) => {
    const r = i % 2 ? inner : 1;
    return [Math.sin((i * Math.PI) / count) * r, Math.cos((i * Math.PI) / count) * r] as const;
  });
function flamePath(c: Ctx, color: string, s: number): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -0.95);
  c.bezierCurveTo(-1.15 * s, -0.95, -1.0 * s, 0.1, -0.5 * s, 0.35 * s - 0.1);
  c.bezierCurveTo(-0.45 * s, 0, -0.3 * s, -0.05, -0.2 * s, 0);
  c.bezierCurveTo(-0.35 * s, 0.5 * s, 0, 0.85 * s, 0.25 * s, 1.7 * s - 0.72);
  c.bezierCurveTo(0.2 * s, 0.4 * s, 0.95 * s, 0.1, 0.85 * s, -0.4);
  c.bezierCurveTo(0.8 * s, -0.8, 0.4 * s, -0.95, 0, -0.95);
  c.fill();
}
function heartPath(c: Ctx, color: string, s: number): void {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -0.92 * s);
  c.bezierCurveTo(-1.5 * s, 0.1 * s, -0.95 * s, 1.15 * s, 0, 0.45 * s);
  c.bezierCurveTo(0.95 * s, 1.15 * s, 1.5 * s, 0.1 * s, 0, -0.92 * s);
  c.fill();
}

export const STICKERS: readonly Sticker[] = [
  { id: 'star', name: 'Star', price: 40, draw(c) { shape(c, '#f6f1df', ray(5, 0.45)); } },
  { id: 'heart', name: 'Heart', price: 40, draw(c) { heartPath(c, '#ff2f7d', 0.95); oval(c, '#ffb3d1', -0.42, 0.38, 0.17, 0.1, 0.7); } },
  { id: 'seven', name: 'Lucky 7', price: 60, draw(c) {
    oval(c, '#ffffff', 0, 0, 0.95);
    shape(c, '#d3231f', [[-0.48, 0.62], [0.5, 0.62], [0.5, 0.34], [0.02, -0.66], [-0.34, -0.66], [0.12, 0.3], [-0.48, 0.3]]);
  } },
  { id: 'smile', name: 'Smile', price: 60, draw(c) {
    oval(c, '#ffd21f', 0, 0, 0.95);
    for (const s of [-1, 1]) oval(c, INK, s * 0.33, 0.28, 0.12, 0.2);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(0, -0.08, 0.56, Math.PI, TAU);
    c.fill();
    oval(c, '#ff5f6d', 0, -0.47, 0.25, 0.13);
  } },
  { id: 'bolt', name: 'Bolt', price: 80, draw(c) { shape(c, '#ffcc12', [[0.28, 1], [-0.62, -0.12], [-0.08, -0.12], [-0.3, -1], [0.62, 0.24], [0.1, 0.24]]); } },
  { id: 'paw', name: 'Paw', price: 80, draw(c) {
    oval(c, INK, 0, -0.38, 0.55, 0.45);
    for (const s of [-1, 1]) { oval(c, INK, s * 0.72, 0.12, 0.2, 0.29, s * -0.4); oval(c, INK, s * 0.28, 0.6, 0.21, 0.32, s * -0.12); }
  } },
  { id: 'clover', name: 'Clover', price: 80, draw(c) {
    shape(c, '#1f7d34', [[-0.06, 0], [0.1, 0], [0.34, -0.95], [0.16, -0.98]]);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.rotate((i * Math.PI) / 2 + Math.PI / 4);
      c.translate(0, 0.46);
      heartPath(c, '#2fae4b', 0.5);
      c.restore();
    }
  } },
  { id: 'target', name: 'Target', price: 100, draw(c) { ['#e0261f', '#ffffff', '#e0261f', '#ffffff', '#e0261f'].forEach((color, i) => oval(c, color, 0, 0, 0.95 - i * 0.2)); } },
  { id: 'flame', name: 'Flame', price: 120, draw(c) { flamePath(c, '#f2360f', 1); flamePath(c, '#ff9415', 0.7); flamePath(c, '#ffe14a', 0.42); } },
  { id: 'crown', name: 'Crown', price: 150, draw(c) {
    shape(c, '#ffbf1a', [[-0.85, -0.6], [-0.95, 0.5], [-0.42, 0.02], [0, 0.8], [0.42, 0.02], [0.95, 0.5], [0.85, -0.6]]);
    shape(c, '#d98500', [[-0.85, -0.6], [-0.82, -0.32], [0.82, -0.32], [0.85, -0.6]]);
    [-0.45, 0, 0.45].forEach((x, i) => oval(c, i === 1 ? '#e0261f' : '#2f8df0', x, -0.46, 0.09));
  } },
  { id: 'skull', name: 'Skull', price: 150, draw(c) {
    oval(c, '#f4f0e4', 0, 0.22, 0.92, 0.74);
    shape(c, '#f4f0e4', [[-0.52, 0], [0.52, 0], [0.46, -0.95], [-0.46, -0.95]]);
    for (const s of [-1, 1]) { oval(c, INK, s * 0.39, 0.12, 0.27, 0.3); shape(c, INK, [[s * 0.14, -0.62], [s * 0.2, -0.62], [s * 0.2, -0.95], [s * 0.14, -0.95]]); }
    shape(c, INK, [[0, -0.12], [-0.13, -0.38], [0.13, -0.38]]);
  } },
  { id: 'shark', name: 'Shark', price: 200, draw(c) {
    shape(c, '#c4161c', [[-1, 0.42], [1, 0.42], [0.72, -0.4], [0, -0.68], [-0.72, -0.4]]);
    for (let i = 0; i < 6; i++) {
      const x = -0.95 + i * 0.32;
      shape(c, '#ffffff', [[x, 0.42], [x + 0.32, 0.42], [x + 0.16, 0.02]]);
      const y = -0.68 + Math.abs(i - 2.5) * 0.09;
      if (i > 0 && i < 5) shape(c, '#ffffff', [[x, y], [x + 0.32, y], [x + 0.16, y + 0.4]]);
    }
  } },
];

const SIZE = 256;
const ready = new Map<StickerId, HTMLCanvasElement>();

/** The sticker as a picture, y down, with the white paper edge real stickers have. */
export function stickerImage(id: StickerId): HTMLCanvasElement {
  const known = ready.get(id);
  if (known) return known;
  const blank = (): [HTMLCanvasElement, Ctx] => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    return [canvas, canvas.getContext('2d') as Ctx];
  };
  const [art, a] = blank();
  a.translate(SIZE / 2, SIZE / 2);
  a.scale(SIZE * 0.43, -SIZE * 0.43);
  STICKERS.find((s) => s.id === id)?.draw(a);
  const [edge, e] = blank();
  for (let i = 0; i < 20; i++) e.drawImage(art, Math.cos((i / 20) * TAU) * 11, Math.sin((i / 20) * TAU) * 11);
  e.globalCompositeOperation = 'source-in';
  e.fillStyle = '#ffffff';
  e.fillRect(0, 0, SIZE, SIZE);
  e.globalCompositeOperation = 'source-over';
  e.drawImage(art, 0, 0);
  ready.set(id, edge);
  return edge;
}
