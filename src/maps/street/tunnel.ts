import * as THREE from 'three';
import { renderer } from '../../core/renderer';
import { halo } from '../pieces';
import { beside as at, sweep, type Rib } from '../sweep';
import { seeded } from '../textures';
import { pointAt } from '../track';
import { addRoof } from '../roofs';
import { add } from '../world';
import { CROSSING, HOLE, TUNNEL, beside, blanket, bumps, snowAt } from './ground';
import { frozenWater, tunnelIce, wallStones } from './surfaces';

// The lower road runs through a heap of snow. A jump of the upper road crosses it over a hole in the roof.
const { half: W, spring, top } = TUNNEL;

/** Height of the vault at this distance from the middle of the lower road. */
const vault = (offset: number): number => (Math.abs(offset) < W ? spring + (top - spring) * Math.sqrt(1 - (offset / W) ** 2) : -1.5);

/** Four planes that cut the hole out of the roof, whatever is drawn there. */
function holePlanes(): THREE.Plane[] {
  const p = pointAt(CROSSING.high);
  const wall = (nx: number, nz: number, far: number): THREE.Plane => new THREE.Plane(new THREE.Vector3(nx, 0, nz), -(nx * p.x + nz * p.z) - far);
  return [wall(p.tx, p.tz, HOLE.half), wall(-p.tx, -p.tz, HOLE.half), wall(-p.tz, p.tx, HOLE.side), wall(p.tz, -p.tx, HOLE.side)];
}

function buildRoof(snow: THREE.Material, planes: THREE.Plane[]): void {
  const ice = new THREE.MeshBasicMaterial({ map: tunnelIce(), side: THREE.DoubleSide, clippingPlanes: planes, clipIntersection: true });
  const ribs: Rib[] = [[-W, -1.5, 0], ...Array.from({ length: 21 }, (_, i): Rib => {
    const x = -Math.cos((Math.PI * i) / 20) * W * 0.9999;
    return [x, vault(x), 0.06 + (i / 20) * 0.88];
  }), [W, -1.5, 1]];
  sweep(ribs, ice, { tile: 24, from: TUNNEL.from, to: TUNNEL.to });
  const cover = (snow as THREE.MeshLambertMaterial).clone();
  Object.assign(cover, { clippingPlanes: planes, clipIntersection: true, side: THREE.DoubleSide });
  blanket(40, 24, (u, v) => {
    const p = at(pointAt(TUNNEL.from + u * (TUNNEL.to - TUNNEL.from)), (v - 0.5) * (W + 10) * 2);
    return [p.x, Math.max(snowAt(p.x, p.z, true), vault((v - 0.5) * (W + 10) * 2) + 0.8), p.z];
  }, cover);
}

/** Vertical skin between two curves, each step gives a place and two heights. */
function skin(steps: number, at_: (k: number) => readonly [x: number, z: number, low: number, high: number], material: THREE.Material): void {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  let run = 0;
  let last: readonly [number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const [x, z, low, high] = at_(i / steps);
    run += last ? Math.hypot(x - last[0], z - last[1]) : 0;
    last = [x, z];
    position.push(x, low, z, x, high, z);
    uv.push(run / 14, low / 14, run / 14, high / 14);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  add(new THREE.Mesh(geometry, material)).receiveShadow = true;
}

/** Icy walls of the hole, from the snow down to the vault. */
function buildHole(): void {
  const p = pointAt(CROSSING.high);
  const lower = pointAt(CROSSING.low);
  const ice = new THREE.MeshLambertMaterial({ map: frozenWater(), emissive: '#3a62b8', side: THREE.DoubleSide });
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]] as const;
  skin(96, (k) => {
    const i = Math.min(3, Math.floor(k * 4));
    const t = k * 4 - i;
    const [a, b] = [corners[i], corners[i + 1]] as [readonly [number, number], readonly [number, number]];
    const along = (a[0] + (b[0] - a[0]) * t) * HOLE.half;
    const spot = at({ ...p, x: p.x + p.tx * along, z: p.z + p.tz * along }, (a[1] + (b[1] - a[1]) * t) * HOLE.side);
    return [spot.x, spot.z, vault(beside(spot.x, spot.z, lower)[1]) - 0.5 - bumps(spot.x, spot.z, 3) * 1.6, snowAt(spot.x, spot.z, true) + 0.1];
  }, ice);
}

/** Stone arch with icicles at both ends. */
function buildPortals(): void {
  const stones: [THREE.Matrix4, string][] = [];
  const spikes: THREE.Matrix4[] = [];
  const random = seeded(3);
  const wall = new THREE.MeshLambertMaterial({ map: wallStones(), side: THREE.DoubleSide });
  for (const metres of [TUNNEL.from, TUNNEL.to]) {
    const p = pointAt(metres);
    const turn = Math.atan2(-p.tz, p.tx);
    const outer = W + 11;
    skin(48, (k) => {
      const offset = (k - 0.5) * 2 * outer;
      const spot = at(p, offset);
      return [spot.x, spot.z, vault(offset), Math.max(vault(offset), snowAt(spot.x, spot.z, true) + 0.3)];
    }, wall);
    const COUNT = 19;
    for (let i = 0; i < COUNT; i++) {
      const a = Math.PI * ((i + 0.5) / COUNT);
      const [x, y] = [-Math.cos(a) * (W + 1.4), spring + Math.sin(a) * (top + 1.4 - spring)];
      const lean = Math.atan2(Math.sin(a) * (top + 1.4), -Math.cos(a) * (W + 1.4));
      stones.push([new THREE.Matrix4().makeRotationY(turn).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - lean)).scale(new THREE.Vector3(4.6 + (i % 2) * 0.5, 3.4, 3.3)).setPosition(at(p, x, y)), ['#8d8799', '#9a5148', '#787490', '#8d8799'][i % 4] as string]);
      for (let k = 0; k < 2; k++) {
        if (i < 3 || i > COUNT - 4 || random() < 0.3) continue;
        const long = 1 + random() * 2.6;
        spikes.push(new THREE.Matrix4().makeScale(0.5 + long * 0.1, long, 0.5 + long * 0.1).setPosition(at({ ...p, x: p.x + (random() - 0.5) * 3 * p.tx }, x * 0.92 + random() * 1.6, vault(x * 0.92) - long / 2 + 0.2)));
      }
    }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) stones.push([new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(5, 2.6, 3.6)).setPosition(at(p, s * (W + 1.6), 0.2 + i * 2.5)), i ? '#9a5148' : '#787490']);
  }
  const blocks = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.75 }), stones.length));
  stones.forEach(([m, color], i) => {
    blocks.setMatrixAt(i, m);
    blocks.setColorAt(i, new THREE.Color(color));
  });
  blocks.castShadow = blocks.receiveShadow = true;
  blocks.frustumCulled = false;
  const ice = add(new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1, 6).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: '#cfe4ff', roughness: 0.15, emissive: '#5f86d8', emissiveIntensity: 0.5 }), spikes.length));
  spikes.forEach((m, i) => ice.setMatrixAt(i, m));
  ice.frustumCulled = false;
}

/** Lamps along both walls. */
function buildLamps(): void {
  const spots: THREE.Vector3[] = [];
  for (let metres = TUNNEL.from + 9; metres < TUNNEL.to; metres += 18) for (const s of [-1, 1]) spots.push(at(pointAt(metres), s * (W - 0.7), 4.6));
  const lamps = add(new THREE.InstancedMesh(new THREE.SphereGeometry(0.75, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0b8' }), spots.length));
  spots.forEach((p, i) => {
    lamps.setMatrixAt(i, new THREE.Matrix4().setPosition(p));
    halo(p.x, p.y, p.z, 15, '#ffb050', 0.65);
  });
  lamps.frustumCulled = false;
}

export function buildTunnel(snow: THREE.Material): void {
  addRoof({ route: 0, from: TUNNEL.from, to: TUNNEL.to, half: W, spring, top });
  renderer.localClippingEnabled = true;
  buildRoof(snow, holePlanes());
  buildHole();
  buildPortals();
  buildLamps();
}
