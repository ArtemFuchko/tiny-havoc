import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// The burning nose of Speedster while its turbo lasts: tongues of toy fire that grow out of the front and lick back around the whole car. +x is the front.
const NOSE = { x: 2.7, y: 0.75, wide: 1.45, high: 0.75 };
const LAYERS = [['#ef2f14', 13, 1], ['#ff9418', 11, 0.8], ['#ffe04a', 9, 0.58]] as const;

function tongues(count: number, size: number, turn: number): THREE.BufferGeometry {
  return mergeGeometries(Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) / count) * Math.PI * 2;
    const long = (3.1 + 1.1 * Math.sin(i * 2.4)) * size;
    // A cone that lies along the car, its tip looks back and a little outwards.
    return new THREE.ConeGeometry(0.46 * size + 0.06, long, 6).translate(0, long / 2, 0).rotateZ(Math.PI / 2 - 0.34).rotateX(-a + Math.PI / 2)
      .translate(-2.3 * (1 - size), Math.sin(a) * NOSE.high * (0.35 + 0.65 * size), Math.cos(a) * NOSE.wide * (0.35 + 0.65 * size));
  }));
}

export interface Comet { root: THREE.Group; burn: (on: boolean, time: number) => void; dispose: () => void }
export function createComet(): Comet {
  const root = new THREE.Group();
  root.position.set(NOSE.x, NOSE.y, 0);
  const parts = LAYERS.map(([color, count, size], i) => new THREE.Mesh(tongues(count, size, i * 0.4), new THREE.MeshBasicMaterial({ color, toneMapped: false })));
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10).scale(1.2, 0.85, 1.5), new THREE.MeshBasicMaterial({ color: '#fff3a8', toneMapped: false }));
  root.add(...parts, core);
  root.visible = false;
  let grown = 0; // 0 to 1, it flares up and dies down
  return {
    root,
    burn(on, time) {
      grown += ((on ? 1 : 0) - grown) * (on ? 0.3 : 0.2);
      root.visible = grown > 0.04;
      parts.forEach((part, i) => part.scale.set(grown * (0.92 + 0.2 * Math.sin(time * (31 + i * 9) + i)), grown * (0.95 + 0.1 * Math.sin(time * 23 + i * 2)), grown * (0.95 + 0.1 * Math.cos(time * 27 + i))));
      core.scale.setScalar(grown * (0.9 + 0.12 * Math.sin(time * 40)));
    },
    dispose: () => [...parts, core].forEach((part) => {
      part.geometry.dispose();
      part.material.dispose();
    }),
  };
}
