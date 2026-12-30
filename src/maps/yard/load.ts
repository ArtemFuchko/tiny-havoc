import * as THREE from 'three';
import type { Air } from '../airs';
import { put, spot, type Props } from '../kit';
import { buildHeap } from '../open/heap';
import { landAt } from '../open/land';
import { buildLater } from '../open/later';
import { smooth } from '../rings';
import { DOWN, avalanche, type Slide } from '../slide';
import { glowTexture, seeded } from '../textures';
import { plan, pointAt } from '../track';
import { add, onTick, within } from '../world';

// Between the two laps of the final a giant truck tips its load: tyres and earth roll onto the road and leave a ramp, then the evening comes.
const SIZE = 7; // the models are seven times smaller
export const HINGE = { x: -1.75, y: 1.42 }; // of the bed, see art/props/yardtruck
const ASIDE = 45; // metres from the middle of the road to the middle of the truck
export const TIPPED = 0.88; // radians
const TYRES = 34;
const CLOUDS = 22;

function buildTruck(props: Props, { at, side }: Slide): { tip: (since: number) => void; edge: THREE.Vector3 } {
  const { x, z, tx, tz } = pointAt(at - 14);
  const truck = add(new THREE.Group());
  const [ox, oz] = [-tz * side, tx * side]; // away from the road, that is where its front looks
  const stand = [-9, 0, 9].map((ahead) => landAt(x + ox * (ASIDE + ahead), z + oz * (ASIDE + ahead)).y);
  truck.position.set(x + ox * ASIDE, Math.min(...stand) - 0.15, z + oz * ASIDE);
  truck.rotation.y = Math.atan2(-oz, ox);
  const bed = new THREE.Group();
  bed.position.set(HINGE.x * SIZE, HINGE.y * SIZE, 0);
  truck.add(bed);
  let load: THREE.InstancedMesh[] = [];
  within(truck, () => put(props, 'dump_truck', [spot(0, 0, 0, SIZE)]));
  within(bed, () => {
    put(props, 'dump_bed', [spot(0, 0, 0, SIZE)]);
    load = put(props, 'dump_load', [spot(0, 0, 0, SIZE)]);
  });
  const edge = new THREE.Vector3(HINGE.x * SIZE - 5, HINGE.y * SIZE + 1.5, 0).applyMatrix4(truck.matrix.compose(truck.position, truck.quaternion, truck.scale));
  return {
    edge,
    tip(since) {
      bed.rotation.z = TIPPED * (since < 0 ? 0 : smooth(since / 1.3));
      const gone = since < 0 ? 0 : smooth((since - 0.5) / 1.1);
      for (const mesh of load) {
        mesh.position.x = -gone * 26; // it slides off the bed
        mesh.visible = gone < 0.98;
      }
    },
  };
}

/** Tyres that jump down from the bed, across the road, and the dust around them. */
function buildRolling(props: Props, slide: Slide, edge: THREE.Vector3): (since: number) => void {
  const random = seeded(815);
  const things = Array.from({ length: TYRES + CLOUDS }, (_, i) => {
    const tyre = i < TYRES;
    // Tyres come to rest on both edges of the heap, the ramp and the road beside it stay free.
    const m = slide.at - slide.ramp - 3 + random() * (slide.ramp + 14);
    const o = tyre ? (random() < 0.62 ? slide.side : -slide.side) * (slide.half + 0.6 + random() * 3.6) : slide.side * (slide.half * 2.2 - random() * slide.half * 3.4);
    const p = pointAt(m);
    const start = edge.clone().add(new THREE.Vector3((random() - 0.5) * 14, random() * 4, (random() - 0.5) * 14));
    return { start, end: new THREE.Vector3(p.x - p.tz * o, p.y, p.z + p.tx * o), late: 0.45 + random() * 0.6, size: tyre ? 1.5 + random() * 1.1 : 14 + random() * 15, spin: random() * 6 };
  });
  const tyres = put(props, 'rimtyre', things.slice(0, TYRES).map(() => new THREE.Matrix4())).map((mesh) => {
    const own = new THREE.Matrix4();
    mesh.getMatrixAt(0, own);
    mesh.frustumCulled = false;
    return { mesh, own };
  });
  const clouds = things.slice(TYRES).map(() => add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#e2b878', transparent: true, opacity: 0, depthWrite: false }))));
  const [matrix, turn, at, scale, axis] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  return (since) => {
    for (const { mesh } of tyres) mesh.visible = since >= 0;
    for (const cloud of clouds) cloud.visible = since >= 0 && since < 5;
    if (since < 0) return;
    things.forEach(({ start, end, late, size, spin }, i) => {
      const t = Math.min(1, Math.max(0, (since - late) / (DOWN - late - 0.05)));
      at.lerpVectors(start, end, t);
      at.y = start.y + (end.y - start.y) * t ** 2; // it falls faster and faster
      if (i >= TYRES) {
        const cloud = clouds[i - TYRES] as THREE.Sprite;
        cloud.position.copy(at).setY(at.y + size * 0.25);
        cloud.scale.setScalar(size * (0.7 + since * 0.45));
        cloud.material.opacity = 0.7 * smooth((since - late) * 3) * (1 - smooth((since - 2) / 3));
        return;
      }
      at.y += size * 0.35 + Math.abs(Math.sin(t * 9 + spin)) * 5 * (1 - t) * t;
      turn.setFromAxisAngle(axis.set(Math.sin(spin), 0.35 * (1 - t), Math.cos(spin)).normalize(), t * 13 + spin * (1 - t) + (t === 1 ? (spin % 1) * 0.5 : 0));
      for (const { mesh, own } of tyres) mesh.setMatrixAt(i, matrix.compose(at, turn, scale.setScalar(size)).multiply(own));
    });
    for (const { mesh } of tyres) mesh.instanceMatrix.needsUpdate = true;
  };
}

export function buildLoad(props: Props, earth: THREE.Material, air: Air): void {
  const { slide } = plan;
  if (!slide) return;
  const { tip, edge } = buildTruck(props, slide);
  const [grow, roll, later] = [buildHeap(slide, earth), buildRolling(props, slide, edge), buildLater(air)];
  onTick((dt) => {
    const { since } = avalanche;
    tip(since);
    roll(since);
    grow(since < 0 ? 0 : smooth((since - 0.9) / (DOWN - 0.9)));
    later(dt);
  });
}
