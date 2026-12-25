import type * as THREE from 'three';
import { blurred, canvasTexture, seeded } from '../textures';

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
