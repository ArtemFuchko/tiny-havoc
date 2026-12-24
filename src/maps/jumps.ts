import * as THREE from 'three';
import { beside, sweep } from './sweep';
import { plan, pointAt } from './track';
import { add } from './world';

// What every ramp needs, whatever the map looks like.

/** Bright arrows on the last metres of every ramp. */
export function buildArrows(color: string): void {
  const paint = new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide });
  for (const { at, ramp = 15 } of plan.jumps) {
    for (const k of [0.12, 0.42, 0.72]) {
      const start = at - ramp + ramp * k;
      for (const s of [-1, 1]) {
        const position: number[] = [];
        for (const [m, o] of [[0, 7.5], [2.4, 7.5], [3.6, 0], [6, 0]] as const) position.push(...beside(pointAt(Math.min(at - 0.2, start + m)), s * o, 0.06).toArray());
        const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
        geometry.setIndex([0, 1, 2, 1, 3, 2]);
        add(new THREE.Mesh(geometry, paint));
      }
    }
  }
}

/** Slanted sides under the ramps, `edge` metres from the middle of the road. */
export function rampSides(material: THREE.Material, edge: number): void {
  for (const { at, ramp = 15, lift = 2.3 } of plan.jumps) {
    for (const s of [-1, 1]) sweep([[s * edge, 0.05, 0], [s * (edge + 0.6), -lift - 0.8, 1]], material, { tile: 9, from: at - ramp, to: at });
  }
}
