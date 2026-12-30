import * as THREE from 'three';
import { renderer } from '../core/renderer';

// What the metal of the statues sees: a dark place with a few bright strips. Gold looks like gold only when dark and light meet in it.
const R = 10;
const degree = Math.PI / 180;
const paint = (color: string, power: number): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });

/** `turn` from the player, plus is to his left; `high` over the horizon; sizes are halves, all in degrees. */
function strip(room: THREE.Scene, turn: number, high: number, wide: number, tall: number, color: string, power: number): void {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R * 0.9, 24, 12, -wide * degree, 2 * wide * degree, (90 - tall) * degree, 2 * tall * degree), paint(color, power));
  mesh.rotation.order = 'YXZ';
  // A strip of a sphere begins around -x, so it is turned to where it belongs.
  mesh.rotation.set(0, (180 - turn) * degree, -high * degree);
  room.add(mesh);
}

const made = new Map<string, THREE.Texture>();
/** `side`: the colour of the strip on the right, it belongs to the world. */
export function mirrorOf(side: string): THREE.Texture {
  const known = made.get(side);
  if (known) return known;
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.SphereGeometry(R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint('#a99bb8', 0.62)));
  room.add(new THREE.Mesh(new THREE.SphereGeometry(R, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint('#d8a07a', 0.5)));
  room.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.95, 24, 8, 0, Math.PI * 2, 0, 30 * degree), paint('#fffbea', 3)));
  strip(room, 48, 30, 9, 32, '#fffbea', 6);
  strip(room, -58, 26, 6, 28, side, 4.5);
  strip(room, 180, 24, 60, 8, '#ffe6c0', 4);
  const maker = new THREE.PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, 0.012);
  maker.dispose();
  room.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    (o.geometry as THREE.BufferGeometry).dispose();
    (o.material as THREE.Material).dispose();
  });
  made.set(side, texture);
  return texture;
}
