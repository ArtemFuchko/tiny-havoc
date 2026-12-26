import * as THREE from 'three';
import { blendMood } from '../../core/renderer';
import { damp } from '../../core/math';
import { bumps, landAt } from '../open/land';
import { buildHeaven } from '../open/heaven';
import { hillTop } from '../open/hills';
import { smooth } from '../rings';
import { DOWN, avalanche, type Slide } from '../slide';
import type { Flakes } from '../street/weather';
import { glowTexture, seeded } from '../textures';
import { plan, pointAt } from '../track';
import { add, onTick } from '../world';
import type { Air } from './airs';

// What one sees of the avalanche: lumps of snow roll down the hill in a white cloud and leave a heap on the road. Behind it the morning comes.
const LUMPS = 80;
const CLOUDS = 26;
const [ROWS, RIBS] = [30, 22];
const SIDE = 5; // metres its sides run out to
const BACK = 8; // ... and behind the edge of the ramp

/** Height of the heap `m` metres after the start line, `o` metres from the middle. */
function heap({ at, half, ramp, lift }: Slide, m: number, o: number): number {
  const share = (m - at) / ramp + 1;
  const along = share <= 0 ? 0 : share <= 1 ? lift * share ** 2 : lift * (1 - smooth(((share - 1) * ramp) / BACK));
  const out = Math.max(0, Math.abs(o) - half);
  const lumps = out > 0.2 && share > 0 ? bumps(m, o * 3, 5) * 1.5 * Math.sin(Math.min(1, out / SIDE) * Math.PI) : 0;
  return along * (1 - smooth(out / SIDE)) + lumps;
}

function buildHeap(slide: Slide, snow: THREE.Material): (grown: number) => void {
  const from = slide.at - slide.ramp - 1;
  const long = slide.ramp + BACK + 3;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const high: number[] = [];
  for (let i = 0; i <= ROWS; i++) for (let k = 0; k <= RIBS; k++) {
    const m = from + (long * i) / ROWS;
    const o = (k / RIBS - 0.5) * 2 * (slide.half + SIDE);
    const p = pointAt(m);
    position.push(p.x - p.tz * o, p.y - 0.08, p.z + p.tx * o);
    high.push(heap(slide, m, o) + 0.12);
    uv.push(m / 24, o / 24);
    const a = i * (RIBS + 1) + k;
    if (i < ROWS && k < RIBS) index.push(a, a + 1, a + RIBS + 1, a + 1, a + RIBS + 2, a + RIBS + 1);
  }
  const geometry = new THREE.BufferGeometry();
  const place = new THREE.Float32BufferAttribute(position, 3);
  geometry.setAttribute('position', place);
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const mesh = add(new THREE.Mesh(geometry, snow));
  mesh.castShadow = mesh.receiveShadow = true;
  // Arrows on the ramp, so everybody sees that one can jump from it.
  const arrows = new THREE.Group();
  const paint = new THREE.MeshBasicMaterial({ color: '#ff8a1c', side: THREE.DoubleSide });
  for (const share of [0.3, 0.55, 0.8]) for (const s of [-1, 1]) {
    const corners = [[0, 7], [2.6, 7], [6.4, 0], [3.8, 0]].flatMap(([m = 0, o = 0]) => {
      const metres = slide.at - slide.ramp + slide.ramp * share + m;
      const p = pointAt(metres);
      return [p.x - p.tz * o * s, p.y + heap(slide, Math.min(metres, slide.at), o) + 0.2, p.z + p.tx * o * s];
    });
    const arrow = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
    arrow.setIndex([0, 1, 2, 0, 2, 3]);
    arrows.add(new THREE.Mesh(arrow, paint));
  }
  add(arrows);
  let shown = -1;
  return (grown) => {
    if (grown === shown) return;
    shown = grown;
    mesh.visible = grown > 0;
    arrows.visible = grown === 1;
    high.forEach((h, i) => place.setY(i, (position[i * 3 + 1] as number) + h * grown));
    place.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  };
}

/** Lumps and the cloud around them on their way down. */
function buildSnowslip(slide: Slide, snow: THREE.Material): (since: number) => void {
  const top = hillTop() as { x: number; z: number };
  const random = seeded(4711);
  const lumps = Array.from({ length: LUMPS + CLOUDS }, (_, i) => {
    // Clouds go everywhere, lumps come to rest on both edges of the heap: the ramp and the road beside it stay free.
    const m = slide.at - slide.ramp - 4 + random() * (slide.ramp + 16);
    const o = i < LUMPS ? (random() < 0.6 ? slide.side : -slide.side) * (slide.half + 0.4 + random() * 4) : slide.side * (-slide.half - 2 + random() * (slide.half * 2 + 16));
    const p = pointAt(m);
    const [bx, bz] = [p.x - p.tz * o, p.z + p.tx * o];
    const [ax, az] = [top.x + (random() - 0.5) * 60, top.z + (random() - 0.5) * 60];
    const way = Array.from({ length: 13 }, (_, k): THREE.Vector3 => {
      const [x, z] = [ax + ((bx - ax) * k) / 12, az + ((bz - az) * k) / 12];
      return new THREE.Vector3(x, k === 12 ? p.y : landAt(x, z).y, z);
    });
    return { way, late: random() * 0.5, size: i < LUMPS ? 0.6 + random() ** 2 * 1.9 : 16 + random() * 18, spin: random() * 6 };
  });
  const stones = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), snow, LUMPS));
  stones.castShadow = true;
  stones.frustumCulled = false;
  const clouds = lumps.slice(LUMPS).map(() => add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))));
  const [matrix, turn, at] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3()];
  return (since) => {
    const on = since >= 0;
    stones.visible = on;
    for (const cloud of clouds) cloud.visible = on && since < 5;
    if (!on) return;
    lumps.forEach(({ way, late, size, spin }, i) => {
      const t = Math.min(1, Math.max(0, (since - late) / (DOWN - 0.3))) ** 1.5;
      const k = Math.min(11.999, t * 12);
      at.lerpVectors(way[Math.floor(k)] as THREE.Vector3, way[Math.floor(k) + 1] as THREE.Vector3, k % 1);
      if (i < LUMPS) {
        at.y += size * 0.4 + (t < 1 ? Math.abs(Math.sin(t * 19 + spin)) * 3 * (1 - t) : 0);
        stones.setMatrixAt(i, matrix.compose(at, turn.setFromAxisAngle(new THREE.Vector3(1, 0.4, spin % 1).normalize(), t * 16 + spin), new THREE.Vector3(size, size * 0.86, size)));
        return;
      }
      const cloud = clouds[i - LUMPS] as THREE.Sprite;
      cloud.position.copy(at).setY(at.y + size * 0.3);
      cloud.scale.setScalar(size * (1 + since * 0.5));
      cloud.material.opacity = 0.85 * smooth(since * 3) * (1 - smooth((since - 1.9) / 3));
    });
    stones.instanceMatrix.needsUpdate = true;
  };
}

export function buildAvalanche(snow: THREE.Material, { mood, morning, flakes }: Air, weather: Flakes): void {
  const { slide } = plan;
  if (!slide) return;
  const [grow, roll] = [buildHeap(slide, snow), buildSnowslip(slide, snow)];
  const dawn = morning && buildHeaven(morning.heaven);
  const before = { ...weather, ...flakes };
  let light = 0;
  onTick((dt) => {
    const { since } = avalanche;
    roll(since);
    grow(since < 0 ? 0 : smooth((since - 0.9) / (DOWN - 0.9)));
    if (!morning || !dawn) return;
    light = since < 0 ? 0 : light + (1 - light) * damp(0.35, dt);
    dawn(light);
    blendMood(mood, morning.mood, light);
    Object.assign(weather, { many: Math.round(before.many * (1 - 0.72 * light)), fall: before.fall * (1 - 0.6 * light), wind: before.wind * (1 - 0.92 * light) });
  });
}
