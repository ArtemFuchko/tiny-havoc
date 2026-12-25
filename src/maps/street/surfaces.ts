import * as THREE from 'three';
import { reflections } from '../../core/renderer';
import { blurred, canvasTexture, seeded } from '../textures';

type Ink = CanvasRenderingContext2D;

/** Soft spots; every spot is repeated over the borders, so the picture has no seams. */
function blots(c: Ink, w: number, h: number, count: number, seed: number, paint: (random: () => number) => { color: string; rx: number; ry: number }, blur = 6): void {
  const random = seeded(seed);
  blurred(c, blur, (l, pad) => {
    for (let i = 0; i < count; i++) {
      const [x, y] = [random() * w, random() * h];
      const { color, rx, ry } = paint(random);
      l.fillStyle = color;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        if (x + dx < -rx - pad || x + dx > w + rx + pad || y + dy < -ry - pad || y + dy > h + ry + pad) continue;
        l.beginPath();
        l.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
        l.fill();
      }
    }
  });
}

/** Dark wet asphalt, ice, tyre tracks and snow blown over it. One tile is 26 m long. */
const icyRoad = (): THREE.CanvasTexture => canvasTexture(1024, 1024, (c, w, h) => {
  c.fillStyle = '#4a5272';
  c.fillRect(0, 0, w, h);
  blots(c, w, h, 150, 5, (r) => ({ color: r() > 0.5 ? 'rgba(120,150,215,.10)' : 'rgba(20,20,48,.14)', rx: 24 + r() * 60, ry: 40 + r() * 90 }));
  const random = seeded(9);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = random() > 0.5 ? 'rgba(220,232,255,.07)' : 'rgba(10,10,30,.12)';
    c.fillRect(random() * w, random() * h, 2 + random() * 2, 3 + random() * 9);
  }
  c.fillStyle = 'rgba(244,240,232,.85)';
  for (const x of [1 / 3, 2 / 3]) for (const y of [0.05, 0.55]) c.fillRect(w * x - 5, h * y, 10, h * 0.22);
  // Snow lies thick at the edges and thin between the wheel tracks.
  blots(c, w, h, 620, 21, (r) => ({ color: `rgba(228,238,255,${0.03 + r() * 0.09})`, rx: 5 + r() * 22, ry: 10 + r() * 60 }));
  for (const [x0, x1, count] of [[0, 0.09, 260], [0.91, 1, 260]] as const) {
    for (let i = 0; i < count; i++) {
      const edge = x0 === 0 ? random() ** 2.2 : 1 - random() ** 2.2;
      c.fillStyle = `rgba(238,244,255,${0.2 + random() * 0.4})`;
      const y = random() * h;
      for (const dy of [-h, 0, h]) {
        c.beginPath();
        c.ellipse(w * (x0 + (x1 - x0) * edge), y + dy, 6 + random() * 16, 20 + random() * 60, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
  for (const x of [0.17, 0.27, 0.45, 0.55, 0.73, 0.83]) {
    c.fillStyle = 'rgba(28,30,56,.30)';
    c.fillRect(w * x - 13, 0, 26, h);
    c.fillStyle = 'rgba(210,225,255,.20)';
    for (let y = 0; y < h; y += 16) c.fillRect(w * x - 12 + (y % 32 ? 13 : 0), y, 11, 5);
  }
});

export const icyAsphalt = (): THREE.Material => new THREE.MeshStandardMaterial({ map: icyRoad(), roughness: 0.42, envMap: reflections, envMapIntensity: 0.35 });

/** Fresh snow: almost white, blue in the hollows. */
export const snowPicture = (): THREE.CanvasTexture => canvasTexture(1024, 1024, (c, w, h) => {
  c.fillStyle = '#e6eeff';
  c.fillRect(0, 0, w, h);
  blots(c, w, h, 130, 31, (r) => ({ color: r() > 0.5 ? 'rgba(255,255,255,.20)' : 'rgba(140,172,245,.11)', rx: 28 + r() * 92, ry: 20 + r() * 60 }), 16);
  // Small waves left by the wind: a light crest and a blue shade under it.
  const random = seeded(4);
  blurred(c, 3, (l) => {
    for (let i = 0; i < 120; i++) {
      const [x, y, long] = [random() * w, random() * h, 40 + random() * 130];
      for (const dx of [-w, 0, w]) for (const [dy, color] of [[0, 'rgba(255,255,255,.55)'], [7, 'rgba(128,160,236,.26)']] as const) {
        l.strokeStyle = color;
        l.lineWidth = 5;
        l.beginPath();
        l.moveTo(x + dx, y + dy);
        l.quadraticCurveTo(x + dx + long / 2, y + dy - 9, x + dx + long, y + dy + 3);
        l.stroke();
      }
    }
  });
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = random() > 0.25 ? 'rgba(255,255,255,.95)' : 'rgba(150,190,255,.8)';
    const r = 1.4 + random() * 1.8;
    c.fillRect(random() * w, random() * h, r, r);
  }
});

/** One old board with frost on it, grain along the picture. */
export const frostyBoard = (): THREE.CanvasTexture => canvasTexture(128, 512, (c, w, h) => {
  const random = seeded(63);
  c.fillStyle = '#a87a5c';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    c.fillStyle = random() > 0.5 ? `rgba(70,38,28,${0.08 + random() * 0.2})` : `rgba(240,205,170,${0.06 + random() * 0.16})`;
    c.fillRect(random() * w, random() * h - 120, 1 + random() * 3, 80 + random() * 260);
  }
  for (let i = 0; i < 3; i++) for (const [r, color] of [[11, 'rgba(66,34,26,.75)'], [6, 'rgba(38,18,18,.85)']] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(24 + i * 40, 90 + i * 150, r * 0.7, r * 1.7, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = '#3a2430';
  c.fillRect(0, 0, 5, h);
  c.fillRect(w - 5, 0, 5, h);
  c.fillStyle = 'rgba(255,236,214,.5)';
  c.fillRect(5, 0, 4, h);
  for (const y of [26, h - 34]) for (const x of [30, 94]) {
    c.fillStyle = '#4a4654';
    c.fillRect(x, y, 9, 9);
    c.fillStyle = '#c9cfe4';
    c.fillRect(x, y, 5, 4);
  }
  blots(c, w, h, 26, 64, (r) => ({ color: `rgba(226,238,255,${0.12 + r() * 0.34})`, rx: 6 + r() * 26, ry: 10 + r() * 46 }), 4);
});

/** Frozen water: blue, with white cracks and snow blown over it. */
export const frozenWater = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  c.fillStyle = '#4f88d6';
  c.fillRect(0, 0, w, h);
  blots(c, w, h, 90, 51, (r) => ({ color: r() > 0.5 ? 'rgba(170,215,255,.22)' : 'rgba(20,50,130,.20)', rx: 20 + r() * 70, ry: 16 + r() * 50 }), 10);
  const random = seeded(52);
  for (let i = 0; i < 26; i++) {
    let [x, y, a] = [random() * w, random() * h, random() * 6.28];
    c.strokeStyle = `rgba(235,246,255,${0.35 + random() * 0.45})`;
    c.lineWidth = 1 + random() * 2.5;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 7; k++) {
      a += (random() - 0.5) * 1.3;
      [x, y] = [x + Math.cos(a) * 26, y + Math.sin(a) * 26];
      c.lineTo(x, y);
    }
    c.stroke();
  }
  blots(c, w, h, 26, 53, (r) => ({ color: 'rgba(240,247,255,.55)', rx: 10 + r() * 40, ry: 6 + r() * 20 }), 5);
});

/** Curb of grey and red stones with snow on some of them. One tile is six stones. */
export const curbStones = (): THREE.Material => new THREE.MeshStandardMaterial({
  roughness: 0.7,
  side: THREE.DoubleSide,
  map: canvasTexture(128, 768, (c, w, h) => {
    const colors = ['#8e8792', '#a8493c', '#777384', '#99909a', '#8c4038', '#847f90'];
    const random = seeded(12);
    colors.forEach((color, i) => {
      const [y, t] = [(i * h) / 6, h / 6];
      c.fillStyle = '#2c2a40';
      c.fillRect(0, y, w, t);
      c.fillStyle = color;
      c.fillRect(0, y + 4, w, t - 8);
      c.fillStyle = 'rgba(255,255,255,.28)';
      c.fillRect(0, y + 4, w, 5);
      for (let k = 0; k < 40; k++) {
        c.fillStyle = random() > 0.5 ? 'rgba(255,240,235,.12)' : 'rgba(20,14,34,.16)';
        c.fillRect(random() * w, y + 6 + random() * (t - 16), 5 + random() * 16, 4 + random() * 6);
      }
    });
    for (let k = 0; k < 70; k++) {
      c.fillStyle = 'rgba(240,246,255,.75)';
      c.beginPath();
      c.ellipse(w * (0.72 + random() * 0.3), random() * h, 6 + random() * 18, 6 + random() * 30, 0, 0, Math.PI * 2);
      c.fill();
    }
  }),
});

/** Big blocks of an old retaining wall. */
export const wallStones = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  const random = seeded(17);
  c.fillStyle = '#2b2b45';
  c.fillRect(0, 0, w, h);
  for (let row = 0; row < 6; row++) {
    for (let i = -1; i < 4; i++) {
      const [bw, bh] = [w / 3, h / 6];
      const x = i * bw + (row % 2 ? bw / 2 : 0);
      c.fillStyle = ['#6d6a86', '#7d7892', '#5f5d7c', '#86707e'][(i + 8 + row * 3) % 4] as string;
      c.fillRect(x + 4, row * bh + 4, bw - 8, bh - 8);
      c.fillStyle = 'rgba(226,234,255,.35)';
      c.fillRect(x + 4, row * bh + 4, bw - 8, 5);
      c.fillStyle = 'rgba(20,16,44,.30)';
      c.fillRect(x + 4, row * bh + bh - 12, bw - 8, 8);
    }
  }
  for (let k = 0; k < 500; k++) {
    c.fillStyle = random() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(10,8,30,.12)';
    c.fillRect(random() * w, random() * h, 5 + random() * 12, 4 + random() * 7);
  }
});

/** Inside of the tunnel: icy blocks, golden at the bottom where the lamps are, blue at the top. Lit by itself. */
export const tunnelIce = (): THREE.CanvasTexture => canvasTexture(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, 0);
  for (const [k, color] of [[0, '#5a3a3a'], [0.10, '#f0a040'], [0.24, '#c07a52'], [0.40, '#6f6796'], [0.5, '#5a68aa'], [0.60, '#6f6796'], [0.76, '#c07a52'], [0.90, '#f0a040'], [1, '#5a3a3a']] as const) g.addColorStop(k, color);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  blots(c, w, h, 200, 41, (r) => ({ color: r() > 0.5 ? 'rgba(255,240,220,.10)' : 'rgba(30,20,70,.13)', rx: 16 + r() * 50, ry: 14 + r() * 50 }));
  c.strokeStyle = 'rgba(36,24,64,.40)';
  c.lineWidth = 6;
  for (let row = 0; row < 14; row++) {
    const x = (row * w) / 14;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    for (let i = 0; i < 3; i++) {
      const y = ((i + (row % 2) / 2) * h) / 3;
      c.moveTo(x, y);
      c.lineTo(x + w / 14, y);
    }
    c.stroke();
  }
});
