import * as THREE from 'three';
import { plan, pointAt } from '../track';
import { add } from '../world';
import { rim } from './land';

// Holes with water under every jump: a canyon through the whole country, or a pond in the middle of the road.
export const DEEP = 9; // metres down to the water
const WATER = 34; // metres of its picture
export const VERGE = 27; // metres of ground that follow the road on each side

export const canyonAt = (metres: number, room = 0): boolean => plan.jumps.some(({ at, gap, half }) => !half && metres > at - room && metres < at + gap + room);
/** Half width of the pond here, 0 where there is none. */
export const pondAt = (metres: number, room = 0): number => plan.jumps.find(({ at, gap, half }) => half && metres > at - room && metres < at + gap + room)?.half ?? 0;

/** Steep sides and the water. */
export function buildCanyons(cliff: THREE.Material, water: THREE.Material, tile: number): void {
  for (const { at, gap, half } of plan.jumps) {
    const reach = half ?? rim(at, 1).aside + VERGE;
    const edge = half ? 0 : 0.6;
    const corner = (metres: number, offset: number, up: number): THREE.Vector3 => {
      const p = pointAt(metres);
      return new THREE.Vector3(p.x - p.tz * offset, p.y + up, p.z + p.tx * offset);
    };
    const face = (a: THREE.Vector3, b: THREE.Vector3, top: number): void => {
      const N = 10;
      const position: number[] = [];
      const uv: number[] = [];
      const index: number[] = [];
      for (let i = 0; i <= N; i++) {
        const p = a.clone().lerp(b, i / N);
        const out = Math.sin(i * 2.1) * 0.5;
        position.push(p.x, p.y + top, p.z, p.x + out, p.y - DEEP - 1, p.z + out);
        const u = (a.distanceTo(b) * i) / N / tile;
        uv.push(u, (DEEP + 1) / tile, u, 0);
        if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      add(new THREE.Mesh(geometry, cliff)).receiveShadow = true;
    };
    const base = half ? 0 : pointAt(at).y - pointAt(at - 20).y; // without the ramp
    const [a, b] = [at, at + gap];
    const level = (metres: number, offset: number): THREE.Vector3 => corner(metres, offset, metres === at ? -base : 0);
    face(level(a, -reach), level(a, reach), edge);
    face(level(b, reach), level(b, -reach), edge);
    face(level(a, reach), level(b, reach), edge);
    face(level(b, -reach), level(a, -reach), edge);
    const middle = pointAt(at + gap / 2);
    const surface = new THREE.PlaneGeometry(gap + 2, reach * 2).rotateX(-Math.PI / 2);
    const uv = surface.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * gap) / WATER, (uv.getY(i) * reach * 2) / WATER);
    const lake = add(new THREE.Mesh(surface, water));
    lake.position.set(middle.x, middle.y - DEEP * (half ? 0.45 : 1), middle.z);
    lake.rotation.y = Math.atan2(-middle.tz, middle.tx);
  }
}
