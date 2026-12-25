import { K, draw, type Part } from '../../garage/pen';
import { seeded } from '../../maps/textures';
import { camo, candy, canister, drift, gloss, neon, rust, wood, type Paint } from './materials';
import { EXTRAS } from './extras';
import { arrowShape, barShape, roundShape, type Cut } from './shapes';

// The interface wears the style of the chosen car: the same buttons, cut and painted like its body.
export interface Skin { cut: Cut; base: string; light: string; dark: string; accent: string; text: string; paint: Paint; well: string; glow?: boolean; title?: readonly [light: string, base: string] }

export const SKINS: Record<string, Skin> = {
  Speedster: { cut: 'slant', base: '#e0261f', light: '#ff6a4d', dark: '#8f1010', accent: '#ffd02e', text: '#ffffff', paint: gloss, well: 'rgba(70,4,8,.5)' },
  Tank: { cut: 'iron', base: '#7d7280', light: '#a99fae', dark: '#3f3844', accent: '#ffb02e', text: '#fff1dc', paint: rust, well: 'rgba(32,24,36,.62)' },
  Nightrider: { cut: 'hex', base: '#2b1a52', light: '#4a2f86', dark: '#130a2c', accent: '#d24dff', text: '#ffffff', paint: neon, well: 'rgba(0,0,0,0)', glow: true },
  Drifter: { cut: 'tyre', base: '#f4f2ee', light: '#ffffff', dark: '#9aa3ad', accent: '#17bda6', text: '#ffffff', paint: drift, well: '#ffffff', title: ['#4fe0cc', '#17a998'] },
  Pirate: { cut: 'plank', base: '#a8683a', light: '#d3945c', dark: '#5a3015', accent: '#f2b21f', text: '#fff1d0', paint: wood, well: 'rgba(52,24,8,.42)' },
  Cute: { cut: 'candy', base: '#ff6fb0', light: '#ffb3d6', dark: '#c22f78', accent: '#ffffff', text: '#ffffff', paint: candy, well: 'rgba(255,240,248,.86)' },
  Rebel: { cut: 'can', base: '#f2ad1c', light: '#ffd766', dark: '#a86a08', accent: '#26222b', text: '#ffffff', paint: canister, well: 'rgba(70,40,4,.42)' },
  Military: { cut: 'crate', base: '#74843a', light: '#a0b058', dark: '#3b471b', accent: '#f4ecd0', text: '#ffffff', paint: camo, well: 'rgba(28,36,12,.6)' },
};

export type Shape = 'arrow' | 'round' | 'bar';
const LINE = 4;
const LIP = 7; // visible thickness under a part

/** Scratches along the edge, as on a toy that has been played with. */
function wear(c: CanvasRenderingContext2D, path: Path2D, w: number, h: number): void {
  const random = seeded(7);
  c.save();
  c.setLineDash(Array.from({ length: 24 }, (_, i) => (i % 2 ? 6 + random() * 46 : 2 + random() * 16)));
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = LINE * 2.4;
  c.stroke(path);
  c.restore();
  const g = c.createLinearGradient(0, h * 0.55, 0, h);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,8,24,.38)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

/** Paints one part of the interface. `w` and `h` are its own units, `scale` turns them into pixels. */
export function paintPart(car: string, shape: Shape, w = 100, h = 100, scale = 2.4): HTMLCanvasElement {
  const skin = SKINS[car] ?? (SKINS.Speedster as Skin);
  const canvas = document.createElement('canvas');
  const room = 8; // around the part, for spikes, bows and glow
  canvas.width = Math.round((w + room * 2) * scale);
  canvas.height = Math.round((h + LIP + room * 2) * scale);
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  c.scale(scale, scale);
  c.translate(room, room);
  c.lineJoin = c.lineCap = 'round';
  const path = new Path2D(shape === 'arrow' ? arrowShape(skin.cut) : shape === 'round' ? roundShape(skin.cut) : barShape(skin.cut, w, h));
  const extras = EXTRAS[car]?.(shape, w, h) ?? { under: [], over: [] };
  draw(c, extras.under as Part[]);
  c.save();
  c.translate(0, LIP);
  c.fillStyle = skin.dark;
  c.strokeStyle = K;
  c.lineWidth = LINE * 2;
  c.stroke(path);
  c.fill(path);
  c.restore();
  c.save();
  c.clip(path);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, skin.light);
  g.addColorStop(0.45, skin.base);
  g.addColorStop(1, skin.base);
  c.fillStyle = g;
  c.fillRect(-5, -5, w + 10, h + 10);
  skin.paint(c, w, h, skin);
  if (shape === 'round') {
    c.fillStyle = skin.well; // a calm place for the picture
    c.beginPath();
    c.arc(50, 50, 33, 0, 7);
    c.fill();
  }
  wear(c, path, w, h);
  c.restore();
  c.strokeStyle = K;
  c.lineWidth = LINE;
  c.stroke(path);
  if (skin.glow) {
    c.save();
    c.clip(path);
    c.shadowColor = skin.accent;
    c.shadowBlur = 9 * scale;
    for (const [width, color] of [[13, skin.accent], [6.5, '#ffd9ff']] as const) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(path);
    }
    c.restore();
    c.lineWidth = LINE * 1.2;
    c.stroke(path);
  }
  draw(c, extras.over as Part[]);
  return canvas;
}
