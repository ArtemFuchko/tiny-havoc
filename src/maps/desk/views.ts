import type * as THREE from 'three';
import { blurred, canvasTexture, seeded } from '../textures';

// Pictures for the walls of the pupil's room.
/** Wallpaper with soft stripes and small stars. */
export const wallpaper = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  c.fillStyle = '#a4dcf5';
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,.22)';
  for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, 0, w / 8, h);
  c.fillStyle = 'rgba(255,255,255,.62)';
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    const [x, y] = [((i + 0.75) * w) / 4, ((k + (i % 2 ? 0.25 : 0.75)) * h) / 4];
    c.beginPath();
    for (let n = 0; n < 10; n++) c.lineTo(x + Math.sin((n * Math.PI) / 5) * (n % 2 ? 6 : 14), y - Math.cos((n * Math.PI) / 5) * (n % 2 ? 6 : 14));
    c.fill();
  }
});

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
  blurred(c, 5, (l) => {
    for (const [x, y, r] of [[60, 70, 24], [86, 62, 30], [112, 74, 24], [190, 110, 20], [212, 104, 26]] as const) disc(l, x, y, r, '#ffffff');
  });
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
