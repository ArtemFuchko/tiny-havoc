import * as THREE from 'three';
import { bumps } from './land';
import { smooth } from '../rings';
import type { Slide } from '../slide';
import { pointAt } from '../track';
import { add } from '../world';

// The heap that lies in the middle of the road after an avalanche or a load of earth: its front is a ramp with arrows.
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

/** What it returns lets the heap grow, 0 to 1. */
export function buildHeap(slide: Slide, stuff: THREE.Material): (grown: number) => void {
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
  const mesh = add(new THREE.Mesh(geometry, stuff));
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
