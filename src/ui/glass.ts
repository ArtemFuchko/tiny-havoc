import { screen, type Splash } from '../core/screen';
import { state } from '../core/state';
import { blurred, seeded } from '../maps/textures';
import { el } from './dom';
import { iconImage } from './skins/icons';

// Things that stick to the glass: lumps of snow, drops of oil, mud, ice. They live in the page above the picture and cost the renderer nothing.
type Ink = CanvasRenderingContext2D;
const SHAPES = 3; // different pictures of every kind
const MOST = 5; // lumps on the glass at once
const LIFE = 1300; // milliseconds, the same as `slide` in the styles

function picture(w: number, h: number, paint: (c: Ink) => void): string {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: w, height: h });
  paint(canvas.getContext('2d') as Ink);
  return `url(${canvas.toDataURL()})`;
}

const COLORS: Record<Splash, { body: string; dark: string; shine: string }> = {
  snow: { body: '#eef4ff', dark: '#a9c2f2', shine: '#ffffff' },
  oil: { body: '#17131f', dark: '#050408', shine: '#5b4b8c' },
  ink: { body: '#2536a8', dark: '#111a63', shine: '#6d86f0' },
  mud: { body: '#6b4524', dark: '#3a2412', shine: '#a87a4a' },
};

/** A lump with drops around it; oil and mud also run down. */
function splat(kind: Splash, seed: number): string {
  const random = seeded(seed * 97 + 11);
  const { body, dark, shine } = COLORS[kind];
  const wet = kind !== 'snow';
  const lump = document.createElement('canvas');
  Object.assign(lump, { width: 192, height: 224 });
  const c = lump.getContext('2d') as Ink;
  const drop = (x: number, y: number, rx: number, ry: number, on = c): void => {
    on.beginPath();
    on.ellipse(x, y, rx, ry, random() * 0.6 - 0.3, 0, Math.PI * 2);
    on.fill();
  };
  c.fillStyle = body;
  for (let i = 0; i < 11; i++) drop(96 + (random() - 0.5) * 78, 80 + (random() - 0.5) * 62, 20 + random() * 17, 18 + random() * 15);
  for (let i = 0; i < (wet ? 13 : 20); i++) drop(96 + (random() - 0.5) * 176, 80 + (random() - 0.5) * 146, 3 + random() * 8, 3 + random() * 8);
  for (let i = 0; i < (wet ? 4 : 2); i++) {
    const [x, long] = [60 + i * 24 + random() * 14, (wet ? 48 : 22) + random() * 56];
    c.beginPath();
    c.moveTo(x - 13, 84);
    c.quadraticCurveTo(x - 4, 104, x - 4, 92 + long);
    c.lineTo(x + 4, 92 + long);
    c.quadraticCurveTo(x + 4, 104, x + 13, 84);
    c.fill();
    drop(x, 92 + long, 7, 10);
  }
  // Light from above, shade below, only on the lump itself.
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 24, 0, 190);
  g.addColorStop(0, shine);
  g.addColorStop(0.4, body);
  g.addColorStop(1, dark);
  c.fillStyle = g;
  c.fillRect(0, 0, 192, 224);
  blurred(c, 5, (layer) => {
    layer.fillStyle = shine;
    for (let i = 0; i < 4; i++) drop(66 + i * 19, 56 + random() * 26, 12, 6, layer);
  });
  return picture(192, 224, (out) => {
    Object.assign(out, { shadowColor: wet ? '#00000090' : '#5f80d0b0', shadowBlur: 8, shadowOffsetY: 5 });
    out.drawImage(lump, 0, 0);
  });
}

/** Ice crystals that grow from all four edges. */
function ice(): string {
  const random = seeded(404);
  const [w, h] = [960, 540];
  return picture(w, h, (c) => {
    for (const [x0, y0, x1, y1] of [[0, 0, w, 0], [0, h, w, h], [0, 0, 0, h], [w, 0, w, h]] as const) {
      const [nx, ny] = [y0 === y1 ? 0 : x0 ? -1 : 1, x0 === x1 ? 0 : y0 ? -1 : 1];
      const g = c.createLinearGradient(x0, y0, x0 + nx * 130, y0 + ny * 130);
      g.addColorStop(0, 'rgba(225,242,255,.85)');
      g.addColorStop(1, 'rgba(190,222,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    const branch = (x: number, y: number, angle: number, long: number, wide: number): void => {
      if (long < 7) return;
      const [ex, ey] = [x + Math.cos(angle) * long, y + Math.sin(angle) * long];
      c.lineWidth = wide;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(ex, ey);
      c.stroke();
      for (const k of [0.45, 0.75]) for (const s of [-1, 1]) branch(x + (ex - x) * k, y + (ey - y) * k, angle + s * 1.05, long * 0.42, wide * 0.7);
    };
    c.strokeStyle = 'rgba(245,251,255,.8)';
    for (let i = 0; i < 70; i++) {
      const along = random();
      const side = i % 4;
      const [x, y, angle] = ([[along * w, 0, Math.PI / 2], [along * w, h, -Math.PI / 2], [0, along * h, 0], [w, along * h, Math.PI]] as const)[side] as readonly [number, number, number];
      branch(x, y, angle + (random() - 0.5) * 1.1, 34 + random() * 78, 2.4);
    }
  });
}

const drawn = new Map<string, string>();
/** Pictures are drawn when they are needed for the first time. */
function shape(kind: Splash): string {
  const n = Math.floor(Math.random() * SHAPES);
  const known = drawn.get(kind + n) ?? splat(kind, n + kind.length * 5);
  drawn.set(kind + n, known);
  return known;
}

/** Lands left or right of the road, so the player still sees where to go. */
function stick({ kind, size }: { kind: Splash; size: number }): void {
  const glass = el('#glass');
  if (glass.childElementCount >= MOST) glass.firstElementChild?.remove(); // the newest matters most
  const lump = document.createElement('i');
  const side = Math.random() < 0.5 ? Math.random() * 22 - 4 : 74 + Math.random() * 20;
  Object.assign(lump.style, { left: `${side}%`, top: `${4 + Math.random() * 50}%`, width: `${size * 34}vh`, backgroundImage: shape(kind) });
  lump.style.setProperty('--turn', `${Math.random() * 40 - 20}deg`);
  glass.append(lump);
  setTimeout(() => lump.remove(), LIFE);
}

let frozen = false;
let swapped = false;

/** Shows what happened on the glass since the last frame. */
export function drawGlass(): void {
  screen.splashes.splice(0).forEach(stick);
  const frost = el('#frost');
  if (screen.frost > 0 && !frozen) frost.style.backgroundImage ||= ice();
  if (screen.frost > 0 || frozen) frost.style.opacity = String(Math.min(1, screen.frost * 1.6));
  frozen = screen.frost > 0;
  if (screen.swap > 0 !== swapped) el('#flash').classList.toggle('show', screen.swap > 0);
  swapped = screen.swap > 0;
  el('#damage').classList.toggle('show', state.damageFlash > 0);
}

const HEARTS = [[0, 14, 19], [8, 37, 12], [1, 58, 17], [15, 5, 11], [19, 80, 12], [30, -2, 9]] as const; // from the left edge, from the top, size: share of the screen; the same on the right
/** The super of Cute: hearts all around the picture, and the arrows of the buttons change sides. */
export function charm(on: boolean): void {
  const glass = el('#charm');
  if (on && !glass.childElementCount) glass.innerHTML = [0, 1].flatMap((right) => HEARTS.map(([x, y, size], i) => `<i style="${right ? 'right' : 'left'}:${x}%;top:${y}%;width:${size}vh;animation-delay:${-0.17 * (i + right * 2)}s">${iconImage('heart')}</i>`)).join('');
  document.body.classList.toggle('confused', on);
}

export function wipeGlass(): void {
  charm(false);
  el('#glass').replaceChildren();
  drawGlass();
}
