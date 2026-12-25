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
export const snowPicture = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  c.fillStyle = '#e9f0ff';
  c.fillRect(0, 0, w, h);
  blots(c, w, h, 130, 31, (r) => ({ color: r() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(150,180,245,.09)', rx: 14 + r() * 46, ry: 10 + r() * 30 }), 9);
  const random = seeded(4);
  for (let i = 0; i < 700; i++) {
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.fillRect(random() * w, random() * h, 1.6, 1.6);
  }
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

/** Evening sky from the horizon up. */
export const eveningSky = (): THREE.CanvasTexture => canvasTexture(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [k, color] of [[0, '#0d1e5e'], [0.25, '#17358c'], [0.42, '#2c5cc0'], [0.5, '#6f9ae6'], [1, '#6f9ae6']] as const) g.addColorStop(k, color);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const random = seeded(77);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(230,240,255,${0.2 + random() * 0.6})`;
    const r = 0.5 + random() * 1.1;
    c.fillRect(random() * w, random() * h * 0.36, r * 2, r * 2);
  }
  blurred(c, 12, (l) => {
    for (let i = 0; i < 26; i++) {
      l.fillStyle = 'rgba(170,200,255,.12)';
      l.beginPath();
      l.ellipse(random() * w, h * (0.22 + random() * 0.24), 60 + random() * 130, 8 + random() * 16, 0, 0, Math.PI * 2);
      l.fill();
    }
  });
});

/** Far houses with lit windows, transparent above the roofs. */
export const skyline = (): THREE.CanvasTexture => canvasTexture(2048, 256, (c, w, h) => {
  const random = seeded(23);
  c.clearRect(0, 0, w, h);
  for (const [color, low, high, lit] of [['#3f66b8', 0.45, 0.9, 0.05], ['#2c4a96', 0.25, 0.62, 0.22]] as const) {
    for (let x = 0; x < w;) {
      const bw = Math.min(w - x, 46 + random() * 90);
      const top = h * (1 - low - random() * (high - low));
      c.fillStyle = color;
      c.fillRect(x, top, bw + 1, h);
      c.fillRect(x + bw * 0.2, top - 10 - random() * 12, bw * 0.16, 30);
      c.fillStyle = 'rgba(225,236,255,.75)';
      c.fillRect(x, top - 3, bw, 5);
      for (let y = top + 14; y < h - 12; y += 20) for (let k = x + 8; k < x + bw - 12; k += 17) {
        if (random() > lit) continue;
        c.fillStyle = random() > 0.4 ? '#ffd27a' : '#f0a850';
        c.fillRect(k, y, 7, 10);
      }
      x += bw;
    }
  }
});
