import * as THREE from 'three';
import type { Axle } from './bodies';
import { SHARED } from './materials';
import { PartBin } from './parts';

/** Chunky toy wheel. The outer group steers, the inner one spins. */
export function createWheel({ radius: r, width }: Axle, side: number): THREE.Group {
  const w = width / 2;
  const profile = [[0.62, -0.86], [0.9, -1], [1, -0.7], [1, 0.7], [0.9, 1], [0.62, 0.86]] as const;
  const tyre = new THREE.LatheGeometry(profile.map(([k, y]) => new THREE.Vector2(r * k, w * y)), 20).rotateX(Math.PI / 2);
  const rubber = new PartBin();
  rubber.add('trim', tyre);
  const lugs = r > 0.7 ? 12 : 18;
  const depth = r > 0.7 ? 0.09 : 0.03;
  for (let i = 0; i < lugs; i++) {
    for (const s of [-1, 1]) {
      const lug = new THREE.BoxGeometry(r * (r > 0.7 ? 0.3 : 0.2), depth * 2, w * 0.86).translate(0, r, s * w * 0.5);
      rubber.add('trim', lug.rotateZ(((i + (s > 0 ? 0.5 : 0)) / lugs) * Math.PI * 2));
    }
  }
  const metal = new PartBin();
  const face = side * w * 0.74;
  metal.add('chrome', new THREE.TorusGeometry(r * 0.6, r * 0.075, 5, 18).translate(0, 0, side * w * 0.86));
  metal.add('chrome', new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.12, 8).rotateX(Math.PI / 2).translate(0, 0, face));
  for (let i = 0; i < 6; i++) metal.add('chrome', new THREE.BoxGeometry(r * 0.17, r * 0.52, 0.07).translate(0, r * 0.33, face).rotateZ((i / 6) * Math.PI * 2));
  const dish = new THREE.CylinderGeometry(r * 0.62, r * 0.62, w * 1.1, 18).rotateX(Math.PI / 2);

  const spinning = new THREE.Group();
  for (const [bin, material] of [[rubber, SHARED.rubber], [metal, SHARED.rim]] as const) {
    for (const [, geometry] of bin.merged()) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = material === SHARED.rubber;
      spinning.add(mesh);
    }
  }
  spinning.add(new THREE.Mesh(dish, SHARED.trim));
  const steering = new THREE.Group();
  steering.add(spinning);
  return steering;
}
