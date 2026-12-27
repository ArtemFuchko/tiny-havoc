import * as THREE from 'three';
import { touchMode } from '../../core/input';
import { camera } from '../../core/renderer';
import { groundAt } from '../curls';
import { put, type PropName, type Props } from '../kit';
import { onTick } from '../world';
import { BUMPER, roadEdge } from './land';
import { alongRims } from './way';

const SIZE = 2.18; // the tyre is a small one in its file
const CLOSE = 34; // metres to a loop where its tyres get all their triangles
const DEEP = 2.1; // metres of a tyre behind the road

/** Tyres with lugs around the outer side of the loops, some of them painted red or white. */
export function buildTyres(props: Props, every = 3.1): void {
  const groups = new Map<string, { name: PropName; places: THREE.Matrix4[] }>();
  alongRims(every, (metres, side, i, route) => {
    const { p, t, u, s } = groundAt(metres, side * (roadEdge(metres, route) + BUMPER * 0.4), route);
    const name = i % 6 === 0 ? 'rimtyre_red' : i % 6 === 3 ? 'rimtyre_white' : 'rimtyre';
    const key = `${name} ${route} ${side} ${Math.round(metres / 400)}`; // two loops far from each other are drawn on their own
    const group = groups.get(key) ?? { name, places: [] };
    const out = s.clone().multiplyScalar(side);
    group.places.push(new THREE.Matrix4().makeBasis(t, out, t.clone().cross(out)).scale(new THREE.Vector3(SIZE, SIZE, SIZE)).setPosition(p.addScaledVector(u, -DEEP)));
    groups.set(key, group);
  });
  const parts = [...groups.values()].map(({ name, places }) => ({ far: put(props, name, places, true), near: touchMode ? [] : put(props, name, places) }));
  if (parts.length) onTick(() => {
    for (const { far, near } of parts) {
      const { center, radius } = far[0]?.boundingSphere as THREE.Sphere;
      const whole = near.length > 0 && center.distanceTo(camera.position) - radius < CLOSE;
      for (const mesh of near) mesh.visible = whole;
      for (const mesh of far) mesh.visible = !whole;
    }
  });
}
