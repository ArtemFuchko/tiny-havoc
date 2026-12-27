import * as THREE from 'three';
import { loadProps, put, spot, type Place, type PropName, type Props } from '../maps/kit';
import { empty, within } from '../maps/world';
import type { ShotKind } from './projectiles';

// What flying things look like: models from `art/props/shots`, everything points to +x.
type ShotName = Extract<PropName, `shot_${string}`>;
const at = (z = 0, size = 1): Place => spot(0, 0, z, size);
const PARTS: Record<ShotKind, readonly [name: ShotName, places: readonly Place[]]> = {
  plasma: ['shot_plasma', [at(0, 1.4)]],
  spikes: ['shot_spike', [at(-1, 1.25), at(0, 1.25), at(1, 1.25)]],
  tyre: ['shot_tyre', [at(0, 1.12)]],
  heart: ['shot_heart', [at(0, 1.1)]],
  ball: ['shot_ball', [at(0, 1.2)]],
  rocket: ['shot_rocket', [at(0, 1.4)]],
  mine: ['shot_mine', [at()]],
  harpoon: ['shot_harpoon', [at()]],
  swap: ['shot_swap', [at()]],
};

let props: Props | null = null;
/** Has to be done before a race; without its files a shot is only its trail. */
export async function loadShots(): Promise<void> {
  try {
    props ??= await loadProps(['shots']);
  } catch {
    // No connection: the race goes on without them.
  }
}
function model(name: ShotName, places: readonly Place[] = [at()]): THREE.Group {
  const group = new THREE.Group();
  within(group, () => props && put(props, name, places));
  return group;
}
/** Takes it off the road again. */
export function forget(thing: THREE.Group): void {
  thing.removeFromParent();
  empty(thing);
}

const EYE = new THREE.SphereGeometry(0.24, 12, 9).translate(0, 1.2, 0);
const RING = new THREE.RingGeometry(1.15, 1.45, 28).rotateX(-Math.PI / 2).translate(0, 0.05, 0);
const lamp = new THREE.MeshStandardMaterial({ color: '#ff2a1c', emissive: '#ff2a1c', emissiveIntensity: 2.2, roughness: 0.4 });
interface Lights { eye: THREE.Mesh; ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> }
const lights = new WeakMap<THREE.Group, Lights>();

export function createShotMesh(kind: ShotKind): THREE.Group {
  const group = model(...PARTS[kind]);
  if (kind !== 'mine') return group;
  const eye = new THREE.Mesh(EYE, lamp);
  const ring = new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: '#ff3a24', transparent: true, depthWrite: false }));
  eye.userData.shared = ring.userData.shared = true;
  group.add(eye, ring);
  lights.set(group, { eye, ring });
  return group;
}

/** A red light on the mine and a ring that runs out over the road, once it lies there. */
export function blink(mine: THREE.Group, age: number, lies: boolean): void {
  const light = lights.get(mine);
  if (!light) return;
  const { eye, ring } = light;
  const beat = (age * 1.7) % 1;
  eye.visible = !lies || beat < 0.55;
  ring.visible = lies;
  ring.scale.setScalar(0.7 + beat * 1.1);
  ring.material.opacity = 0.85 * (1 - beat);
}

/** A fat toy bomb, its nose looks down. */
export const createBomb = (): THREE.Group => model('shot_bomb');

// A rope is one piece of a metre again and again. Three strands go once around each other in it, so the pieces fit.
const PIECE = 1.15; // metres one of them covers
const MOST = 260; // of them
export interface Rope { group: THREE.Group; own: THREE.Matrix4[] }

export function createRope(): Rope {
  const group = model('shot_rope', Array.from({ length: MOST }, () => at()));
  const own = group.children.map((mesh) => {
    const matrix = new THREE.Matrix4();
    if (mesh instanceof THREE.InstancedMesh) mesh.getMatrixAt(0, matrix);
    mesh.frustumCulled = false;
    return matrix;
  });
  return { group, own };
}

const FRONT = new THREE.Vector3(1, 0, 0);
const [way, middle, turn, size, matrix, piece] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4()];
const THICK = { near: 0.98, more: 0.008 }; // it gets thicker with every metre, so its far end can still be seen
/** Lays it along a line of points. */
export function layRope({ group, own }: Rope, points: readonly THREE.Vector3[]): void {
  let n = 0;
  let out = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]] as [THREE.Vector3, THREE.Vector3];
    const long = way.subVectors(b, a).length();
    if (long < 0.01) continue;
    turn.setFromUnitVectors(FRONT, way.divideScalar(long));
    const pieces = Math.max(1, Math.round(long / PIECE));
    const thick = THICK.near + out * THICK.more;
    size.set((long / pieces) * 1.02, thick, thick);
    out += long;
    for (let k = 0; k < pieces && n < MOST; k++, n++) {
      matrix.compose(middle.copy(a).addScaledVector(way, ((k + 0.5) * long) / pieces), turn, size);
      group.children.forEach((mesh, j) => mesh instanceof THREE.InstancedMesh && mesh.setMatrixAt(n, piece.multiplyMatrices(matrix, own[j] as THREE.Matrix4)));
    }
  }
  for (const mesh of group.children) if (mesh instanceof THREE.InstancedMesh) {
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }
}
