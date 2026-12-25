import { seeded } from '../../maps/textures';

// What the parts are made of. Each painter fills a rectangle; the outline of the part is already the clipping path.
type Ink = CanvasRenderingContext2D;
export type Paint = (c: Ink, w: number, h: number, skin: { base: string; light: string; dark: string; accent: string }) => void;

const line = (c: Ink, color: string, width: number, points: readonly number[]): void => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i] as number, points[i + 1] as number);
  c.stroke();
};
const blob = (c: Ink, color: string, x: number, y: number, rx: number, ry = rx, turn = 0): void => {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, 7);
  c.fill();
};
/** Worn spot with a ragged edge. */
function chip(c: Ink, random: () => number, color: string, x: number, y: number, r: number): void {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const k = r * (0.55 + random() * 0.6);
    c.lineTo(x + Math.cos(a) * k * 1.4, y + Math.sin(a) * k);
  }
  c.fill();
}

/** Glossy racing paint with two stripes. */
export const gloss: Paint = (c, w, h, { accent }) => {
  const s = h / 100;
  for (const [x, t] of [[0.56, 13], [0.78, 5]] as const) line(c, accent, t * s, [w * x + 22 * s, -4, w * x - 22 * s, h + 4]);
  line(c, 'rgba(255,255,255,.5)', 5 * s, [w * 0.2, 17 * s, w * 0.46, 17 * s]);
};

/** Iron eaten by rust. */
export const rust: Paint = (c, w, h) => {
  const random = seeded(17);
  const s = h / 100;
  for (let i = 0; i < (w / h) * 16; i++) {
    const [x, y] = [random() * w, random() * h];
    blob(c, 'rgba(120,58,24,.4)', x, y, (8 + random() * 12) * s, (6 + random() * 8) * s, random() * 3);
    chip(c, random, '#7c3f20', x, y, (3 + random() * 8) * s);
    chip(c, random, '#b8662f', x + s, y + s, (2 + random() * 4.5) * s);
  }
  for (let i = 0; i < (w / h) * 9; i++) {
    const [x, y] = [random() * w, random() * h];
    line(c, 'rgba(235,230,235,.5)', 1.5 * s, [x, y, x + (random() - 0.3) * 26 * s, y + (random() - 0.5) * 14 * s]);
  }
};

/** Dark glass with a glowing tube along the edge; the tube is drawn by `edge`. */
export const neon: Paint = (c, w, h, { accent }) => {
  const s = h / 100;
  const g = c.createRadialGradient(w / 2, h, 0, w / 2, h, h * 1.1);
  g.addColorStop(0, `${accent}77`);
  g.addColorStop(1, `${accent}00`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) line(c, `${accent}30`, 1.4 * s, [0, h - (i ** 1.6 * 4 + 6) * s, w, h - (i ** 1.6 * 4 + 6) * s]);
};

/** White body with a teal wedge and tyre marks. */
export const drift: Paint = (c, w, h, { accent }) => {
  const s = h / 100;
  if (w > h * 1.5) { // white letters stand on a long plate, so it is mostly turquoise
    c.fillStyle = accent;
    c.fillRect(0, 0, w, h);
    for (const [from, color] of [[0.8, '#222630'], [0.84, '#f4f2ee']] as const) {
      c.fillStyle = color;
      c.beginPath();
      for (const [x, y] of [[w * from, h], [w * from + h * 0.5, 0], [w, 0], [w, h]] as const) c.lineTo(x, y);
      c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.fillRect(0, h * 0.1, w * 0.8, h * 0.16);
    return;
  }
  c.fillStyle = accent;
  c.beginPath();
  c.moveTo(w * 0.5, h);
  c.lineTo(w, h * 0.28);
  c.lineTo(w, h);
  c.fill();
  c.fillStyle = '#222630';
  c.beginPath();
  c.moveTo(w * 0.42, h);
  c.lineTo(w, h * 0.16);
  c.lineTo(w, h * 0.28);
  c.lineTo(w * 0.5, h);
  c.fill();
  for (let i = 0; i < w / (9 * s); i++) line(c, 'rgba(40,44,56,.32)', 4 * s, [i * 9 * s, 16 * s, i * 9 * s + 5 * s, 24 * s]);
};

/** Old boards with nails. */
export const wood: Paint = (c, w, h, { dark }) => {
  const random = seeded(23);
  const s = h / 100;
  const boards = 4;
  for (let i = 0; i < boards; i++) {
    const y = (i / boards) * h;
    c.fillStyle = `rgba(${i % 2 ? '255,210,150,.14' : '60,24,6,.16'})`;
    c.fillRect(0, y, w, h / boards);
    for (let k = 0; k < (w / h) * 6; k++) {
      const [x, yy] = [random() * w, y + random() * (h / boards)];
      line(c, 'rgba(70,30,10,.35)', 1.4 * s, [x, yy, x + (14 + random() * 34) * s, yy + (random() - 0.5) * 3 * s]);
    }
    line(c, dark, 3 * s, [0, y, w, y]);
    for (const x of [0.09, 0.91]) blob(c, '#3b2415', w * x, y + h / boards / 2, 2.4 * s);
  }
};

/** Hard candy with dots and a big shine. */
export const candy: Paint = (c, w, h) => {
  const s = h / 100;
  for (let y = 0; y < 6; y++) for (let x = 0; x < w / (18 * s); x++) blob(c, 'rgba(255,255,255,.34)', (x + (y % 2) / 2) * 20 * s, (y * 19 + 6) * s, 3.4 * s);
  blob(c, 'rgba(255,255,255,.62)', w * 0.32, 21 * s, Math.min(w * 0.2, 30 * s), 7 * s, -0.12);
  blob(c, 'rgba(255,255,255,.75)', w * 0.32 + Math.min(w * 0.2, 30 * s) + 10 * s, 24 * s, 4 * s);
};

/** Dusty yellow sheet metal with a pressed cross and black corner stripes. */
export const canister: Paint = (c, w, h, { dark }) => {
  const random = seeded(31);
  const s = h / 100;
  for (const [k, color, t] of [[2, 'rgba(255,246,190,.55)', 7], [0, dark, 7]] as const) {
    line(c, color, t * s, [w * 0.5 - 62 * s, 12 * s + k * s, w * 0.5 + 62 * s, 88 * s + k * s]);
    line(c, color, t * s, [w * 0.5 + 62 * s, 12 * s + k * s, w * 0.5 - 62 * s, 88 * s + k * s]);
  }
  for (const side of [0, 1]) for (let i = 0; i < 4; i++) {
    const x = side ? w - 26 * s : 0;
    line(c, '#26222b', 6 * s, [x + (i * 13 - 14) * s, h, x + (i * 13 + 6) * s, h - 20 * s]);
  }
  for (let i = 0; i < (w / h) * 9; i++) chip(c, random, 'rgba(92,66,30,.75)', random() * w, random() * h, (1.5 + random() * 4) * s);
};

/** Camouflage. */
export const camo: Paint = (c, w, h) => {
  const random = seeded(41);
  const s = h / 100;
  for (let i = 0; i < (w / h) * 13; i++) {
    const [x, y] = [random() * w, random() * h];
    const color = ['#4c5a26', '#a5975a', '#2f3a1c'][i % 3] as string;
    for (let k = 0; k < 3; k++) blob(c, color, x + (random() - 0.5) * 22 * s, y + (random() - 0.5) * 16 * s, (7 + random() * 9) * s, (5 + random() * 6) * s, random() * 3);
  }
};
