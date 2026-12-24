import * as THREE from 'three';
import { canvasTexture, seeded } from '../textures';

// Hand-painted surfaces of the repair shop. The driving surfaces are one road width across and 26 m long.
type Ctx = CanvasRenderingContext2D;
const SIZE = 1024;

function specks(c: Ctx, seed: number, count: number, light: string, dark: string, size: number): void {
  const random = seeded(seed);
  for (let i = 0; i < count; i++) {
    c.fillStyle = random() > 0.5 ? light : dark;
    c.fillRect(random() * SIZE, random() * SIZE, 1 + random() * size, 1 + random() * size * 2);
  }
}

/** Soft dirty clouds that also wrap around the edges. */
function stains(c: Ctx, seed: number, count: number, color: string, size: number): void {
  const random = seeded(seed);
  for (let i = 0; i < count; i++) {
    const [x, y, r] = [random() * SIZE, random() * SIZE, size * (0.4 + random())];
    for (const dx of [-SIZE, 0, SIZE]) {
      for (const dy of [-SIZE, 0, SIZE]) {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  }
}

/** White dashes near both edges, painted long ago. */
function edgeDashes(c: Ctx): void {
  const random = seeded(19);
  for (const x of [0.045, 0.94]) {
    for (let k = 0; k < 4; k++) {
      c.fillStyle = 'rgba(245,238,224,.92)';
      c.fillRect(SIZE * x, (k + 0.18) * (SIZE / 4), SIZE * 0.015, SIZE * 0.16);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = 'rgba(150,92,48,.7)';
        c.fillRect(SIZE * x + random() * 14, (k + 0.18) * (SIZE / 4) + random() * SIZE * 0.16, 2 + random() * 6, 2 + random() * 9);
      }
    }
  }
}

function planks(c: Ctx, count: number, base: readonly string[], seed: number): void {
  const random = seeded(seed);
  const w = SIZE / count;
  for (let i = 0; i < count; i++) {
    c.fillStyle = base[Math.floor(random() * base.length)] as string;
    c.fillRect(i * w, 0, w, SIZE);
    for (let k = 0; k < 90; k++) {
      c.fillStyle = random() > 0.45 ? `rgba(84,42,16,${0.05 + random() * 0.13})` : `rgba(255,214,150,${0.04 + random() * 0.12})`;
      c.fillRect(i * w + random() * w, random() * SIZE - 200, 1 + random() * 3, 120 + random() * 520);
    }
    c.fillStyle = 'rgba(48,22,10,.85)';
    c.fillRect(i * w - 2, 0, 5, SIZE);
    c.fillStyle = 'rgba(255,222,165,.35)';
    c.fillRect(i * w + 3, 0, 3, SIZE);
    const y = random() * SIZE;
    c.fillStyle = 'rgba(48,22,10,.8)';
    c.fillRect(i * w, y, w, 5);
    for (const dy of [-16, 20]) for (const dx of [0.2, 0.8]) c.fillRect(i * w + w * dx, y + dy, 7, 7);
  }
}

const solid = (map: THREE.Texture, roughness: number, metalness = 0): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ map, roughness, metalness });

/** Workbench top: long boards along the road. */
export const woodRoad = (): THREE.Material => solid(canvasTexture(SIZE, SIZE, (c) => {
  planks(c, 7, ['#c9833f', '#c17a38', '#d08d48', '#b97334'], 23);
  stains(c, 5, 16, 'rgba(40,18,8,.35)', 70);
  edgeDashes(c);
}), 0.62);

/** Riveted sheet metal with rust. */
export const metalRoad = (): THREE.Material => solid(canvasTexture(SIZE, SIZE, (c) => {
  c.fillStyle = '#7d7b86';
  c.fillRect(0, 0, SIZE, SIZE);
  specks(c, 9, 9000, 'rgba(255,255,255,.06)', 'rgba(20,16,28,.08)', 7);
  stains(c, 31, 22, 'rgba(150,70,24,.45)', 76);
  stains(c, 77, 14, 'rgba(24,20,30,.4)', 110);
  const random = seeded(4);
  for (let i = 0; i < 70; i++) {
    c.strokeStyle = `rgba(235,235,245,${0.1 + random() * 0.25})`;
    c.lineWidth = 1 + random() * 2;
    c.beginPath();
    const [x, y] = [random() * SIZE, random() * SIZE];
    c.moveTo(x, y);
    c.lineTo(x + (random() - 0.5) * 60, y + 40 + random() * 200);
    c.stroke();
  }
  for (const [x, y, w, h] of [[0, 0, SIZE, 8], [0, SIZE / 2, SIZE, 8], [SIZE / 2 - 4, 0, 8, SIZE / 2], [SIZE / 4, SIZE / 2, 8, SIZE / 2], [SIZE * 0.75, SIZE / 2, 8, SIZE / 2]] as const) {
    c.fillStyle = 'rgba(22,18,28,.85)';
    c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fillRect(x + (w > h ? 0 : 8), y + (w > h ? 8 : 0), w > h ? w : 3, w > h ? 3 : h);
  }
  for (const y of [34, SIZE / 2 - 26, SIZE / 2 + 34, SIZE - 26]) {
    for (let x = 32; x < SIZE; x += 80) {
      c.fillStyle = 'rgba(20,16,26,.7)';
      c.beginPath();
      c.arc(x + 2, y + 3, 11, 0, 7);
      c.fill();
      c.fillStyle = '#b9b7c2';
      c.beginPath();
      c.arc(x, y, 9, 0, 7);
      c.fill();
    }
  }
  edgeDashes(c);
}), 0.5, 0.35);

/** Boards for legs and sides of the track; `repeat` in pictures. */
export const timber = (u = 1, v = 1): THREE.MeshStandardMaterial => {
  const map = canvasTexture(256, 256, (c) => {
    c.scale(0.25, 0.25);
    planks(c, 3, ['#c07a34', '#b06c2c', '#cc883f'], 41);
    stains(c, 6, 9, 'rgba(36,16,8,.45)', 160);
  });
  map.repeat.set(u, v);
  return solid(map, 0.72);
};

export const concrete = (): THREE.CanvasTexture => canvasTexture(SIZE, SIZE, (c) => {
  c.fillStyle = '#8d8580';
  c.fillRect(0, 0, SIZE, SIZE);
  specks(c, 3, 9000, 'rgba(255,240,220,.07)', 'rgba(20,14,16,.09)', 6);
  stains(c, 8, 26, 'rgba(46,34,32,.17)', 150);
  stains(c, 15, 12, 'rgba(196,160,120,.18)', 180);
  c.fillStyle = 'rgba(30,22,22,.75)';
  c.fillRect(0, 0, SIZE, 7);
  c.fillRect(0, 0, 7, SIZE);
});

/** Painted wall: blue-grey below, warm plaster above, boards all over. */
export const wall = (): THREE.CanvasTexture => canvasTexture(SIZE, SIZE, (c) => {
  planks(c, 9, ['#c9a878', '#d2b182', '#bf9d6e'], 51);
  c.fillStyle = 'rgba(92,112,146,.86)';
  c.fillRect(0, SIZE * 0.66, SIZE, SIZE * 0.34);
  c.fillStyle = '#e0a020';
  c.fillRect(0, SIZE * 0.645, SIZE, 14);
  stains(c, 61, 14, 'rgba(30,18,16,.18)', 200);
});

export const hazard = (): THREE.CanvasTexture => canvasTexture(256, 64, (c, w, h) => {
  c.fillStyle = '#e5a516';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2424';
  for (let x = -h; x < w; x += 64) {
    c.beginPath();
    c.moveTo(x, h);
    c.lineTo(x + 32, h);
    c.lineTo(x + 32 + h, 0);
    c.lineTo(x + h, 0);
    c.fill();
  }
  const random = seeded(12);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = 'rgba(110,98,92,.6)';
    c.fillRect(random() * w, random() * h, 2 + random() * 8, 1 + random() * 4);
  }
});

/** Bright summer day behind the gate and the windows. */
export const daylight = (): THREE.CanvasTexture => canvasTexture(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#58b4ee');
  g.addColorStop(0.7, '#d8f0f6');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const random = seeded(33);
  const puff = (color: string, y: number, r: number, count: number): void => {
    c.fillStyle = color;
    for (let i = 0; i < count; i++) {
      c.beginPath();
      c.arc(random() * w, y + random() * r, r * (0.6 + random() * 0.6), 0, 7);
      c.fill();
    }
  };
  puff('rgba(255,255,255,.8)', h * 0.3, 34, 16);
  puff('#6fae4a', h * 0.78, 52, 26);
  puff('#8cc653', h * 0.86, 46, 26);
  c.fillStyle = '#b9b09c';
  c.fillRect(0, h * 0.93, w, h * 0.07);
});
