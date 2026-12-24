import * as THREE from 'three';
import { boxes, halo } from '../pieces';
import { canvasTexture, glowTexture, seeded } from '../textures';
import { add, onTick } from '../world';
import { LAMPS, LAND, snowAt } from './ground';
import { snowPicture } from './surfaces';

// What stands around the track: the street with the parked car, sidewalks, fence, strings of lights.
export const STREET_Y = -8; // the roadway of the real street lies under the curb
export const CURB_Z = -146;
export const FAR_CURB_Z = -372;
export const FRONT_Z = 214; // house fronts on this side

/** Snowy roadway with ruts: one tile is 150 m long and as wide as the street. */
const roadway = (): THREE.CanvasTexture => canvasTexture(512, 512, (c, w, h) => {
  const random = seeded(61);
  c.fillStyle = '#7f8cb8';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = random() > 0.45 ? `rgba(232,240,255,${0.1 + random() * 0.3})` : 'rgba(52,58,98,.22)';
    c.fillRect(random() * w, random() * h, 30 + random() * 130, 3 + random() * 9);
  }
  for (const y of [0.22, 0.4, 0.62, 0.8]) {
    c.fillStyle = 'rgba(58,64,104,.55)';
    c.fillRect(0, h * y, w, 20);
    c.fillStyle = 'rgba(226,236,255,.5)';
    for (let x = 0; x < w; x += 16) c.fillRect(x, h * y + (x % 32 ? 3 : 11), 9, 6);
  }
});

function flat(x0: number, x1: number, z0: number, z1: number, y: number, map: THREE.Texture, tile: number, across = (z1 - z0) / tile): void {
  map.repeat.set((x1 - x0) / tile, across);
  const mesh = add(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map })));
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.receiveShadow = true;
}

function buildStreetFloor(): void {
  const REACH = 900;
  flat(-REACH, REACH, FAR_CURB_Z, CURB_Z, STREET_Y, roadway(), 150, 1);
  flat(-REACH, REACH, LAND.front - 4, REACH, 0.7, snowPicture(), 46);
  flat(-REACH, LAND.left + 4, CURB_Z, LAND.front, 0.7, snowPicture(), 46);
  flat(LAND.right - 4, REACH, CURB_Z, LAND.front, 0.7, snowPicture(), 46);
  flat(-REACH, REACH, -REACH, FAR_CURB_Z, 1, snowPicture(), 46);
  // The real curb: huge stones for a toy car, each a little different.
  const random = seeded(8);
  const stones: [number, number, number, number, number, number][] = [];
  const caps: [number, number, number, number, number, number][] = [];
  for (let x = -640; x < 640; x += 37) {
    const y = -2.6 + random() * 1.2;
    stones.push([x, y, CURB_Z + 3, 35.6, 11, 12], [x, y, FAR_CURB_Z - 3, 35.6, 11, 12]);
    if (random() > 0.25) caps.push([x + random() * 6 - 3, y + 5.9, CURB_Z + 3.4, 26 + random() * 8, 1.7, 9 + random() * 3]);
  }
  boxes(new THREE.MeshStandardMaterial({ color: '#8f8ba4', roughness: 0.8 }), stones);
  boxes(new THREE.MeshLambertMaterial({ color: '#f2f6ff' }), caps);
}

/** Iron fence with snow on the rail between the sidewalk and the houses. */
function buildFence(): void {
  const iron = new THREE.MeshStandardMaterial({ color: '#39415f', roughness: 0.6, metalness: 0.2 });
  const snow = new THREE.MeshLambertMaterial({ color: '#f2f6ff' });
  const Z = LAND.front + 8;
  const posts: [number, number, number, number, number, number][] = [];
  const caps: [number, number, number, number, number, number][] = [];
  for (let x = -330; x <= 330; x += 44) {
    posts.push([x, 11, Z, 6, 22, 6], [x, 22.5, Z, 8, 2.4, 8]);
    caps.push([x, 24.8, Z, 7.6, 2.6, 7.6]);
    if (x > 300) continue;
    for (const y of [7, 17]) posts.push([x + 22, y, Z, 40, 2, 2.2]);
    caps.push([x + 22, 18.6, Z, 40, 1.5, 3]);
    for (let k = 1; k < 7; k++) posts.push([x + k * 6.3, 11.5, Z, 1.2, 15, 1.2]);
  }
  boxes(iron, posts);
  boxes(snow, caps, false);
}

const STRINGS = [
  [[-150, 78, 132], [-70, 74, -126]], [[-30, 78, 128], [40, 74, -122]], [[92, 78, 134], [282, 74, -120]], [[-215, 74, -128], [-296, 70, 60]],
] as const;

/** Bulbs on sagging wires high over the track. */
function buildStrings(): void {
  const bulbs: THREE.Vector3[] = [];
  const wire = new THREE.LineBasicMaterial({ color: '#1b2140' });
  for (const [a, b] of STRINGS) {
    const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const count = Math.round(from.distanceTo(to) / 13);
    const line: THREE.Vector3[] = [];
    for (let i = 0; i <= count * 2; i++) {
      const t = i / (count * 2);
      const p = from.clone().lerp(to, t);
      p.y -= Math.sin(Math.PI * t) * 20;
      line.push(p);
      if (i % 2) bulbs.push(p.clone().setY(p.y - 1.5));
    }
    add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(line), wire));
  }
  const lamps = add(new THREE.InstancedMesh(new THREE.SphereGeometry(1.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: false }), bulbs.length));
  bulbs.forEach((p, i) => lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(p)));
  lamps.frustumCulled = false;
  const glow = new THREE.PointsMaterial({ map: glowTexture(), color: '#ffb045', size: 13, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  const halos = add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(bulbs), glow));
  onTick((_, time) => { glow.opacity = 0.68 + Math.sin(time * 2.2) * 0.1; });
  halos.frustumCulled = false;
}

/** Light around the lanterns; the lanterns themselves are props. */
export const LAMP_SIZE = 9.4;
function buildLampLight(): void {
  for (const [x, z, turn] of LAMPS) {
    const a = (turn * Math.PI) / 180;
    halo(x + Math.cos(a) * 2.05 * LAMP_SIZE, snowAt(x, z) + 6.3 * LAMP_SIZE, z - Math.sin(a) * 2.05 * LAMP_SIZE, 62, '#ffb45a', 0.6);
  }
}

export function buildTown(): void {
  buildStreetFloor();
  buildFence();
  buildStrings();
  buildLampLight();
}
