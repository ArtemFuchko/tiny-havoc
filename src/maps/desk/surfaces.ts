import * as THREE from 'three';
import { reflections } from '../../core/renderer';
import { canvasTexture, seeded } from '../textures';

/** Squared paper with lanes drawn in marker and grey tyre tracks. One tile is 26 m long. */
const paperRoad = (): THREE.CanvasTexture => canvasTexture(1024, 1024, (c, w, h) => {
  const random = seeded(5);
  c.fillStyle = '#f3eddb';
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(92,150,220,.42)';
  for (let i = 0; i < 32; i++) {
    c.fillRect(i * 32, 0, 3, h);
    c.fillRect(0, i * 32, w, 3);
  }
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = random() > 0.5 ? 'rgba(150,120,70,.08)' : 'rgba(255,255,255,.20)';
    c.fillRect(random() * w, random() * h, 3 + random() * 7, 2 + random() * 3);
  }
  for (const x of [0.15, 0.26, 0.44, 0.55, 0.73, 0.84]) {
    for (let y = 0; y < h; y += 16) {
      c.fillStyle = `rgba(58,54,82,${0.13 + 0.07 * Math.sin((y / h) * Math.PI * 4 + x * 20)})`;
      c.fillRect(w * x - 20 + ((y / 16) % 2) * 8, y, 34, 7);
    }
  }
  c.strokeStyle = 'rgba(38,76,190,.80)';
  c.lineWidth = 7;
  c.lineCap = 'round';
  for (const x of [w / 3, (w * 2) / 3]) for (const y of [60, 572]) for (const d of [-6, 0, 6]) {
    c.beginPath();
    c.moveTo(x + d, y + random() * 10);
    c.lineTo(x + d + random() * 3, y + 240 - random() * 10);
    c.stroke();
  }
});
export const paperSheet = (): THREE.Material => new THREE.MeshStandardMaterial({ map: paperRoad(), roughness: 0.82 });

/** Edge of the paper road: a red line drawn with a marker instead of a curb. */
export const paperMargin = (): THREE.Material => new THREE.MeshStandardMaterial({
  roughness: 0.82,
  side: THREE.DoubleSide,
  map: canvasTexture(64, 256, (c, w, h) => {
    c.fillStyle = '#f3eddb';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e03a30';
    c.fillRect(0, 0, w * 0.52, h);
    c.fillStyle = 'rgba(255,255,255,.18)';
    for (let y = 0; y < h; y += 32) c.fillRect(0, y, w * 0.52, 12);
  }),
});

/** Green cutting mat with a yellow grid. */
export const cuttingMat = (): THREE.Material => new THREE.MeshStandardMaterial({
  roughness: 0.85,
  map: canvasTexture(1024, 1024, (c, w, h) => {
    const random = seeded(15);
    c.fillStyle = '#23805a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = random() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,30,20,.10)';
      c.fillRect(random() * w, random() * h, 4 + random() * 14, 2 + random() * 3);
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 4 ? 'rgba(240,225,120,.28)' : 'rgba(250,235,130,.75)';
      c.fillRect(i * 64, 0, i % 4 ? 2 : 5, h);
      c.fillRect(0, i * 64, w, i % 4 ? 2 : 5);
    }
    c.strokeStyle = 'rgba(210,240,225,.30)';
    for (let i = 0; i < 26; i++) {
      c.lineWidth = 1 + random() * 2;
      const [x, y, a] = [random() * w, random() * h, random() * 3];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 160, y + Math.sin(a) * 160);
      c.stroke();
    }
    c.fillStyle = '#ffffff';
    for (const x of [1 / 3, 2 / 3]) for (const y of [0.05, 0.55]) c.fillRect(w * x - 6, h * y, 12, h * 0.22);
  }),
});

/** Long warm wood grain of the desk; one tile is 130 m. */
export const deskWood = (light = '#d99a58', dark = '#a9642d'): THREE.CanvasTexture => canvasTexture(1024, 1024, (c, w, h) => {
  const random = seeded(33);
  c.fillStyle = light;
  c.fillRect(0, 0, w, h);
  c.filter = 'blur(3px)';
  for (let i = 0; i < 420; i++) {
    const [y, x, long, thick] = [random() * h, random() * w, 160 + random() * 560, 2 + random() * 9];
    c.fillStyle = random() > 0.4 ? dark : '#f0bd80';
    c.globalAlpha = 0.07 + random() * 0.17;
    for (const dx of [-w, 0]) for (const dy of [-h, 0, h]) {
      c.beginPath();
      c.ellipse(x + dx + long / 2, y + dy, long, thick, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.filter = 'none';
  c.globalAlpha = 1;
});

/** Wet ink. */
export const wetInk = (): THREE.Material => new THREE.MeshStandardMaterial({ color: '#1c2c96', roughness: 0.06, envMap: reflections, envMapIntensity: 0.8 });

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const shape = (c: CanvasRenderingContext2D, color: string, points: readonly (readonly [number, number])[]): void => {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.fill();
};
/** Children's drawings and a timetable for the wall. */
const DRAWINGS: Record<'house' | 'rocket' | 'car' | 'timetable', Draw> = {
  house(c, w, h) {
    c.fillStyle = '#6cc05a';
    c.fillRect(0, h * 0.82, w, h);
    c.fillStyle = '#ffcf5c';
    c.fillRect(w * 0.3, h * 0.48, w * 0.36, h * 0.38);
    shape(c, '#e2574a', [[w * 0.25, h * 0.5], [w * 0.48, h * 0.22], [w * 0.71, h * 0.5]]);
    c.fillStyle = '#7a4a2a';
    c.fillRect(w * 0.43, h * 0.64, w * 0.1, h * 0.22);
    disc(c, w * 0.86, h * 0.18, w * 0.08, '#ffc02e');
  },
  rocket(c, w, h) {
    c.fillStyle = '#2a3f8f';
    c.fillRect(0, 0, w, h);
    const random = seeded(8);
    for (let i = 0; i < 26; i++) disc(c, random() * w, random() * h, 2.5, '#fff3b0');
    shape(c, '#ffb02e', [[w * 0.43, h * 0.66], [w * 0.5, h * 0.95], [w * 0.57, h * 0.66]]);
    shape(c, '#e5452f', [[w * 0.29, h * 0.72], [w * 0.4, h * 0.45], [w * 0.6, h * 0.45], [w * 0.71, h * 0.72], [w * 0.5, h * 0.64]]);
    shape(c, '#f2f2f6', [[w * 0.4, h * 0.67], [w * 0.4, h * 0.34], [w * 0.5, h * 0.1], [w * 0.6, h * 0.34], [w * 0.6, h * 0.67]]);
    disc(c, w * 0.5, h * 0.42, w * 0.055, '#59c8ff');
  },
  car(c, w, h) {
    c.fillStyle = '#bfe6ff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#8a8a96';
    c.fillRect(0, h * 0.76, w, h);
    shape(c, '#e0402f', [[w * 0.16, h * 0.74], [w * 0.17, h * 0.5], [w * 0.31, h * 0.48], [w * 0.41, h * 0.31], [w * 0.63, h * 0.31], [w * 0.73, h * 0.48], [w * 0.84, h * 0.52], [w * 0.85, h * 0.74]]);
    shape(c, '#dff4ff', [[w * 0.37, h * 0.47], [w * 0.44, h * 0.35], [w * 0.61, h * 0.35], [w * 0.67, h * 0.47]]);
    for (const x of [0.32, 0.68]) {
      disc(c, w * x, h * 0.75, w * 0.085, '#2a2834');
      disc(c, w * x, h * 0.75, w * 0.035, '#d8d8e4');
    }
  },
  timetable(c, w, h) {
    ['#f26a5a', '#f5b23c', '#5fbf6a', '#4c9be8', '#9a6ae0'].forEach((color, i) => {
      const x = w * (0.04 + i * 0.19);
      c.fillStyle = color;
      c.fillRect(x, h * 0.05, w * 0.16, h * 0.13);
      for (let k = 0; k < 6; k++) {
        c.fillStyle = '#e6ebf5';
        c.fillRect(x, h * (0.22 + k * 0.125), w * 0.16, h * 0.1);
        c.fillStyle = '#a6aec6';
        c.fillRect(x + w * 0.015, h * (0.26 + k * 0.125), w * (0.05 + ((i * 37 + k * 53) % 60) / 800), h * 0.022);
      }
    });
  },
};
export type Drawing = keyof typeof DRAWINGS;
export const drawing = (name: Drawing): THREE.CanvasTexture => canvasTexture(384, 288, (c, w, h) => {
  c.fillStyle = '#fdfaf0';
  c.fillRect(0, 0, w, h);
  DRAWINGS[name](c, w, h);
});

/** Bright day behind the window. */
export const sunnyDay = (): THREE.CanvasTexture => canvasTexture(256, 256, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#7cc4ff');
  g.addColorStop(0.8, '#e8f8ff');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.filter = 'blur(5px)';
  for (const [x, y, r] of [[60, 70, 24], [86, 62, 30], [112, 74, 24], [190, 110, 20], [212, 104, 26]] as const) disc(c, x, y, r, '#ffffff');
  c.filter = 'blur(2px)';
  for (const [x, y, r, color] of [[20, 262, 60, '#4f9e4a'], [110, 276, 70, '#67b553'], [210, 262, 64, '#4a9447']] as const) disc(c, x, y, r, color);
});

/** The rest of the room, far away: shelves with books and toys, a bed, a door. */
export const farRoom = (): THREE.CanvasTexture => canvasTexture(1024, 512, (c, w, h) => {
  const random = seeded(71);
  c.fillStyle = '#a9d8f0';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#f7f1e2';
  c.fillRect(0, h * 0.9, w, h * 0.1);
  for (const [x0, wide] of [[40, 270], [690, 250]] as const) {
    c.fillStyle = '#b8743c';
    c.fillRect(x0, 70, wide, h);
    for (let row = 0; row < 4; row++) {
      const y = 84 + row * 98;
      c.fillStyle = '#7d4a24';
      c.fillRect(x0 + 10, y, wide - 20, 84);
      for (let x = x0 + 14; x < x0 + wide - 30;) {
        const [bw, bh] = [9 + random() * 13, 48 + random() * 30];
        if (random() > 0.16) {
          c.fillStyle = ['#d8423a', '#3f74d8', '#3fa065', '#f0a63a', '#8a55cc', '#f2e6cc'][Math.floor(random() * 6)] as string;
          c.fillRect(x, y + 84 - bh, bw, bh);
        }
        x += bw + 2;
      }
    }
  }
  c.fillStyle = '#e06a5a';
  c.fillRect(370, 330, 260, 130);
  c.fillStyle = '#fff6ea';
  c.fillRect(380, 300, 84, 50);
  c.fillStyle = '#8a4b24';
  c.fillRect(352, 250, 18, 220);
  c.fillStyle = '#f2ead8';
  for (const [x, y] of [[400, 90], [500, 130], [560, 70]] as const) c.fillRect(x, y, 70, 54);
  c.fillStyle = 'rgba(190,226,244,.38)'; // far things are paler
  c.fillRect(0, 0, w, h);
});
