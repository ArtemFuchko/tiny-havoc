import * as THREE from 'three';
import { reflections } from '../../core/renderer';
import { blurred, canvasTexture, seeded } from '../textures';

/** These paints take a moment to make and many tracks use them, so they are made once and stay in memory. */
function once<T extends THREE.Material>(make: () => T): () => T {
  let made: T | null = null;
  return () => {
    made ??= make();
    made.userData.shared = true;
    return made;
  };
}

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
export const paperSheet = once(() => new THREE.MeshStandardMaterial({ map: paperRoad(), roughness: 0.82, side: THREE.DoubleSide }));

/** Edge of the paper road: a red line drawn with a marker instead of a curb. */
export const paperMargin = once(() => new THREE.MeshStandardMaterial({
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
}));

/** Cardboard: smooth on the outer and inner fifth of the picture, with its waves showing on the two cut sides between them. One tile is 40 m long. */
export const cardboard = once(() => new THREE.MeshStandardMaterial({
  roughness: 0.8,
  side: THREE.DoubleSide,
  map: canvasTexture(1024, 1024, (c, w, h) => {
    const random = seeded(29);
    c.fillStyle = '#d78c38';
    c.fillRect(0, 0, w, h);
    blurred(c, 14, (l) => {
      for (let i = 0; i < 70; i++) {
        l.fillStyle = random() > 0.5 ? 'rgba(255,205,130,.16)' : 'rgba(120,62,14,.14)';
        l.fillRect(random() * w, random() * h - 60, 20 + random() * 90, 60 + random() * 200);
      }
    });
    for (let i = 0; i < 9000; i++) { // paper fibres
      c.fillStyle = random() > 0.5 ? 'rgba(255,226,170,.16)' : 'rgba(110,56,14,.16)';
      c.fillRect(random() * w, random() * h, 1 + random() * 2, 3 + random() * 9);
    }
    for (const x of [0.1, 0.8]) { // the waves between two sheets
      c.fillStyle = '#7a4212';
      c.fillRect(w * x, 0, w * 0.1, h);
      c.strokeStyle = '#eeb067';
      c.lineWidth = 9;
      c.beginPath();
      for (let y = -8; y <= h + 8; y += 4) c.lineTo(w * (x + 0.05) + Math.sin((y / h) * Math.PI * 2 * 24) * w * 0.034, y);
      c.stroke();
      c.fillStyle = '#f0b56c';
      c.fillRect(w * x, 0, w * 0.012, h);
      c.fillRect(w * (x + 0.088), 0, w * 0.012, h);
    }
  }),
}));

/** Green cutting mat with a yellow grid. */
export const cuttingMat = once(() => new THREE.MeshStandardMaterial({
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
}));

/** Long warm wood grain of the desk; one tile is 130 m. */
export const deskWood = (light = '#d99a58', dark = '#a9642d'): THREE.CanvasTexture => canvasTexture(1024, 1024, (c, w, h) => {
  const random = seeded(33);
  c.fillStyle = light;
  c.fillRect(0, 0, w, h);
  blurred(c, 3, (l) => {
    for (let i = 0; i < 420; i++) {
      const [y, x, long, thick] = [random() * h, random() * w, 160 + random() * 560, 2 + random() * 9];
      l.fillStyle = random() > 0.4 ? dark : '#f0bd80';
      l.globalAlpha = 0.07 + random() * 0.17;
      for (const dx of [-w, 0]) for (const dy of [-h, 0, h]) {
        l.beginPath();
        l.ellipse(x + dx + long / 2, y + dy, long, thick, 0, 0, Math.PI * 2);
        l.fill();
      }
    }
  });
});

/** Wet ink. */
export const wetInk = (): THREE.Material => new THREE.MeshStandardMaterial({ color: '#1c2c96', roughness: 0.06, envMap: reflections, envMapIntensity: 0.8 });
