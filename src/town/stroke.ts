import * as THREE from 'three';
import { LIFT, lotOf } from './layout';
import type { Point } from './contour';

// The line that a finger is drawing right now, before it becomes ground or a hedge: a bright band over the lawn.
const MOST = 600; // points
const corners = new THREE.BufferAttribute(new Float32Array(MOST * 6), 3);
const geometry = new THREE.BufferGeometry().setAttribute('position', corners);
geometry.setIndex(Array.from({ length: MOST - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
const paint = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6 });
export const strokeMesh = new THREE.Mesh(geometry, paint);
strokeMesh.frustumCulled = false;
strokeMesh.renderOrder = 4;
strokeMesh.visible = false;
const tip = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), paint);
strokeMesh.add(tip);
tip.renderOrder = 4;

/** Metres of the plot; nothing hides it. */
export function showStroke(car: string, line: readonly Point[] | null, half = 1, color = '#ffffff'): void {
  strokeMesh.visible = !!line?.length;
  if (!line?.length) return;
  const { x, z } = lotOf(car);
  const points = line.slice(-MOST);
  points.forEach((p, i) => {
    const [a, b] = [points[Math.max(0, i - 1)] as Point, points[Math.min(points.length - 1, i + 1)] as Point];
    const far = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [sx, sz] = [(-(b.z - a.z) / far) * half, ((b.x - a.x) / far) * half];
    corners.setXYZ(i * 2, x + p.x + sx, LIFT + 0.2, z + p.z + sz);
    corners.setXYZ(i * 2 + 1, x + p.x - sx, LIFT + 0.2, z + p.z - sz);
  });
  corners.needsUpdate = true;
  geometry.setDrawRange(0, Math.max(0, points.length - 1) * 6);
  const last = points[points.length - 1] as Point;
  tip.position.set(x + last.x, LIFT + 0.21, z + last.z);
  tip.scale.setScalar(half);
  paint.color.set(color);
}
