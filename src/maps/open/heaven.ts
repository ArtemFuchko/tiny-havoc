import * as THREE from 'three';
import { camera } from '../../core/renderer';
import { canvasTexture, seeded } from '../textures';
import { add, onTick } from '../world';

// Sky and mountains travel with the camera, so they never come closer.
export interface Heaven {
  colors: readonly (readonly [height: number, color: string])[]; // 0 is straight up, 1 the horizon
  stars?: number;
  moon?: { turn: number; height: number; color: string; size?: number; sun?: boolean }; // a sun has no craters
  clouds?: number;
  cloud?: readonly [belly: string, bright: string];
  rainbow?: number; // how strong
  ranges: readonly { peak: string; foot: string; high: number; far: number; rough: number }[]; // mountains, the farthest first
}

/** Round white clouds with a shaded belly. */
function paintClouds(c: CanvasRenderingContext2D, w: number, h: number, count: number, [belly, bright]: readonly [string, string]): void {
  const random = seeded(31);
  for (let i = 0; i < count; i++) {
    const [x, y] = [random() * w, h * (0.24 + random() * 0.2)];
    const size = (14 + random() * 26) * (1.25 - y / h);
    const puffs = Array.from({ length: 7 }, (_, k) => [x + (k - 3) * size * 0.62 + random() * 8, y - Math.sin(((k + 0.6) / 7) * Math.PI) * size * (0.5 + random() * 0.4), size * (0.55 + 0.45 * Math.sin(((k + 0.6) / 7) * Math.PI))] as const);
    for (const [paint, down] of [[belly, size * 0.16], [bright, 0]] as const) {
      c.fillStyle = paint;
      c.beginPath();
      for (const [px, py, r] of puffs) for (const off of [-w, 0, w]) {
        c.moveTo(px + off + r, py + down);
        c.ellipse(px + off, py + down, r, r * 0.72, 0, 0, Math.PI * 2);
      }
      c.fill();
    }
  }
}

/** Seven soft bands from the horizon and back, opposite of the sun. */
function paintRainbow(c: CanvasRenderingContext2D, w: number, h: number, strong: number): void {
  const [x, y] = [w * 0.62, h * 0.535];
  const bands = ['#ff3b3b', '#ff9a2e', '#ffe14a', '#4fd05a', '#3aa8ff', '#4a5ae8', '#9a4fe0'];
  const wide = 7;
  c.lineWidth = wide + 1.5;
  bands.forEach((color, i) => {
    c.strokeStyle = color;
    c.globalAlpha = 0.42 * strong;
    c.beginPath();
    c.ellipse(x, y, 250 - i * wide, 232 - i * wide, 0, Math.PI, Math.PI * 2);
    c.stroke();
  });
  c.globalAlpha = 1;
}

export function buildDome({ colors, stars = 0, moon, clouds = 0, cloud = ['#b9d6ea', '#ffffff'], rainbow = 0 }: Heaven): THREE.Mesh {
  const map = canvasTexture(2048, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h / 2);
    for (const [k, color] of colors) g.addColorStop(k, color);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const random = seeded(77);
    for (let i = 0; i < stars; i++) {
      const y = random() ** 1.4 * h * 0.46;
      const r = (0.6 + random() ** 4 * 2.2) * (1 - y / h);
      c.fillStyle = `rgba(235,242,255,${0.35 + random() * 0.6})`;
      c.beginPath();
      c.arc(random() * w, y, r, 0, Math.PI * 2);
      c.fill();
    }
    paintClouds(c, w, h, clouds, cloud);
    if (rainbow) paintRainbow(c, w, h, rainbow);
    if (!moon) return;
    const k = (moon.size ?? 34) / 34;
    c.translate(moon.turn * w, moon.height * h);
    c.scale(k, k);
    const [x, y] = [0, 0];
    const glow = c.createRadialGradient(x, y, 10, x, y, 190 / k ** 0.6);
    glow.addColorStop(0, 'rgba(210,228,255,.65)');
    glow.addColorStop(1, 'rgba(160,190,255,0)');
    c.fillStyle = glow;
    c.fillRect(x - 200, y - 200, 400, 400);
    c.fillStyle = moon.color;
    c.beginPath();
    c.arc(x, y, 34, 0, Math.PI * 2);
    c.fill();
    if (moon.sun) return;
    c.fillStyle = 'rgba(150,175,225,.55)';
    for (const [dx, dy, r] of [[-10, -8, 8], [12, 6, 6], [-4, 14, 5], [14, -14, 4]] as const) {
      c.beginPath();
      c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(840, 40, 20), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false, depthWrite: false })));
  dome.renderOrder = -4;
  return dome;
}

/** A ring of peaks: bright on top, the colour of the haze below. */
function buildRange({ peak, foot, high, far, rough }: Heaven['ranges'][number], seed: number): THREE.Mesh {
  const N = 220;
  const random = seeded(seed * 7919 + 3);
  const waves = Array.from({ length: 7 }, (_, i) => ({ k: Math.round((3 + i * i * 1.7) * rough), at: random() * 7, much: 1 / (1 + i * 0.75) }));
  const position: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const [top, low] = [new THREE.Color(peak), new THREE.Color(foot)];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const y = high * (0.42 + 0.58 * Math.abs(waves.reduce((sum, w) => sum + Math.sin(a * w.k + w.at) * w.much, 0) / 2.2));
    for (const [k, paint] of [[0, low], [0.45, low.clone().lerp(top, 0.35)], [1, top]] as const) {
      position.push(Math.cos(a) * far, -30 + (y + 30) * k, Math.sin(a) * far);
      color.push(paint.r, paint.g, paint.b);
    }
    if (i === N) break;
    for (const k of [0, 1]) index.push(i * 3 + k, i * 3 + k + 1, i * 3 + k + 3, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, depthWrite: false })));
}

/** What it returns lets this sky show through, 0 to 1: one sky can come over another. */
export function buildHeaven(heaven: Heaven): (shown: number) => void {
  const dome = buildDome(heaven);
  const ranges = heaven.ranges.map((range, i) => {
    const mesh = buildRange(range, i + 1);
    mesh.renderOrder = -3 + i * 0.1;
    mesh.frustumCulled = false;
    return mesh;
  });
  onTick(() => {
    dome.position.copy(camera.position);
    for (const range of ranges) range.position.set(camera.position.x, camera.position.y * 0.6, camera.position.z);
  });
  return (shown) => {
    for (const mesh of [dome, ...ranges]) {
      const paint = mesh.material as THREE.MeshBasicMaterial;
      mesh.visible = shown > 0.003;
      paint.transparent = true;
      paint.opacity = shown;
    }
  };
}
