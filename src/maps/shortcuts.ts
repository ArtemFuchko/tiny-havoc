import * as THREE from 'three';
import { freePart } from './borders';
import { pointAt, routeInfo } from './track';
import { add } from './world';

/** Simple planks for a narrow way; maps with their own bridges do not need it. */
export function buildPlanks(route: number, color = '#c79352', uneven = 0, map: THREE.Texture | null = null): void {
  const { half } = routeInfo(route);
  const { from, to } = freePart(route, -1.5); // from the edge of the asphalt on
  const count = Math.round((to - from) / 2);
  const planks = add(new THREE.InstancedMesh(new THREE.BoxGeometry(uneven ? 1.85 : 2.1, 0.5, half * 2 + 1), new THREE.MeshStandardMaterial({ color, map, roughness: 0.7 }), count));
  const m = new THREE.Matrix4();
  for (let k = 0; k < count; k++) {
    const p = pointAt(from + 0.5 + (k / count) * (to - from - 1), route);
    m.makeRotationFromEuler(new THREE.Euler(-Math.atan(p.bank), Math.atan2(-p.tz, p.tx), Math.atan(p.slope), 'YXZ')).setPosition(p.x, p.y - 0.26, p.z);
    planks.setMatrixAt(k, m);
    if (uneven) planks.setColorAt(k, new THREE.Color().setScalar(1 - uneven * (0.5 + 0.5 * Math.sin(k * 12.9))));
  }
  planks.castShadow = planks.receiveShadow = true;
  planks.frustumCulled = false;
}
