import * as THREE from 'three';
import { glowTexture } from './textures';
import { add } from './world';

// Small things every map is built from.

/** Boxes of one material in one draw call: [x, y, z, width, height, depth]. */
export function boxes(material: THREE.Material, list: readonly (readonly [number, number, number, number, number, number])[], shadow = true): THREE.InstancedMesh {
  const mesh = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, list.length));
  list.forEach(([x, y, z, w, h, d], i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z)));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}

/** Warm light around a bulb. */
export function halo(x: number, y: number, z: number, size: number, color = '#ffc877', opacity = 0.7): THREE.Sprite {
  const glow = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  glow.scale.setScalar(size);
  glow.position.set(x, y, z);
  return glow;
}
