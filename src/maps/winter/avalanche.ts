import * as THREE from 'three';
import { buildHeap } from '../open/heap';
import { landAt } from '../open/land';
import { buildLater } from '../open/later';
import { hillTop } from '../open/hills';
import { smooth } from '../rings';
import { DOWN, avalanche, type Slide } from '../slide';
import type { Flakes } from './weather';
import { glowTexture, seeded } from '../textures';
import { plan, pointAt } from '../track';
import { add, onTick } from '../world';
import type { Air } from '../airs';

// What one sees of the avalanche: lumps of snow roll down the hill in a white cloud and leave a heap on the road. Behind it the morning comes.
const LUMPS = 80;
const CLOUDS = 26;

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

export function buildAvalanche(snow: THREE.Material, air: Air, weather: Flakes): void {
  const { slide } = plan;
  if (!slide) return;
  const [grow, roll, later] = [buildHeap(slide, snow), buildSnowslip(slide, snow), buildLater(air)];
  const before = { ...weather, ...air.flakes };
  onTick((dt) => {
    const { since } = avalanche;
    roll(since);
    grow(since < 0 ? 0 : smooth((since - 0.9) / (DOWN - 0.9)));
    const light = later(dt);
    Object.assign(weather, { many: Math.round(before.many * (1 - 0.72 * light)), fall: before.fall * (1 - 0.6 * light), wind: before.wind * (1 - 0.92 * light) });
  });
}
