import * as THREE from 'three';
import { blurred, canvasTexture } from '../maps/textures';
import { theme } from './theme';
import type { Box } from './zones';

// Soft dark ground under everything that stands on a plot, all of it in one draw call. Without it things seem to float over the grass.
const SPREAD = 0.42; // metres that the shade reaches beyond a thing
const MOST = 320;
const soft = canvasTexture(64, 64, (c, w, h) => {
  blurred(c, 5, (layer) => {
    layer.fillStyle = '#ffffff';
    layer.fillRect(10, 10, w - 20, h - 20);
  });
});
export const shades = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), MOST);
shades.frustumCulled = false;
shades.count = 0;
shades.renderOrder = 1;

const [matrix, at, size, flat] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion()];
/** `spots`: the ground under every thing and its height, in the town. */
export function layShades(spots: readonly { box: Box; y: number }[]): void {
  const [color, strong] = theme().shade;
  shades.material.color.set(color);
  shades.material.opacity = strong;
  shades.count = Math.min(MOST, spots.length);
  spots.slice(0, MOST).forEach(({ box: [left, right, back, front], y }, i) => {
    const k = 64 / 44; // the picture has a soft border
    shades.setMatrixAt(i, matrix.compose(at.set((left + right) / 2, y, (back + front) / 2), flat, size.set((right - left + SPREAD) * k, 1, (front - back + SPREAD) * k)));
  });
  shades.instanceMatrix.needsUpdate = true;
}
