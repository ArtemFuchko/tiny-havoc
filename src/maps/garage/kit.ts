import * as THREE from 'three';
import { loadPicture, loadShape } from '../../core/models';
import { reflections } from '../../core/renderer';
import { add } from '../world';

// Tools and car parts from `art/props`. One paint picture per set, copies of a prop share one draw call.
const SETS = ['tools', 'parts', 'redcar'] as const;
export type PropName = 'chest' | 'can' | 'wrench' | 'screwdriver' | 'hammer' | 'tyres' | 'engine' | 'plug' | 'nut' | 'bolt' | 'gear' | 'battery' | 'lamp' | 'jack' | 'redcar';
/** Where a copy stands: place, size, turn around the vertical axis, lean along and across, in degrees. */
export interface Place { x: number; y: number; z: number; size: number; turn?: number; lean?: number; roll?: number }

interface Prop { node: THREE.Object3D; paint: THREE.Material }
let loading: Promise<Map<string, Prop>> | null = null;
const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
glowing.userData.shared = true;

async function loadSet(set: string, props: Map<string, Prop>): Promise<void> {
  const [{ nodes }, map, data] = await Promise.all([loadShape(`maps/${set}`), loadPicture(`maps/${set}_color`, true), loadPicture(`maps/${set}_data`, false)]);
  const paint = new THREE.MeshStandardMaterial({ map, roughnessMap: data, metalnessMap: data, roughness: 1, metalness: 1, envMap: reflections, envMapIntensity: 0.6 });
  paint.userData.shared = true;
  nodes.forEach((node, name) => props.set(name, { node, paint }));
}

/** The files are asked for once and stay in memory. */
export function loadProps(): Promise<Map<string, Prop>> {
  loading ??= (async () => {
    const props = new Map<string, Prop>();
    await Promise.all(SETS.map((set) => loadSet(set, props)));
    return props;
  })();
  return loading;
}

const DEGREE = Math.PI / 180;
export const placing = ({ x, y, z, size, turn = 0, lean = 0, roll = 0 }: Place): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(roll * DEGREE, turn * DEGREE, lean * DEGREE, 'YXZ')), new THREE.Vector3(size, size, size));

/** Puts copies of a prop on the map; `light` takes the version with fewer triangles. */
export function put(props: Map<string, Prop>, name: PropName, spots: readonly Place[], light = false): void {
  const prop = props.get(light ? `${name}_far` : name);
  const full = props.get(name);
  if (!prop || !full) throw new Error(`No such prop: ${name}`);
  const show = (node: THREE.Object3D, only: 'paint' | 'glow' | 'all'): void => node.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const glows = (o.material as THREE.Material).name === 'glow';
    if ((only === 'paint' && glows) || (only === 'glow' && !glows)) return;
    const mesh = add(new THREE.InstancedMesh(o.geometry as THREE.BufferGeometry, glows ? glowing : prop.paint, spots.length));
    spots.forEach((spot, i) => mesh.setMatrixAt(i, placing(spot).multiply(o.matrixWorld)));
    mesh.castShadow = mesh.receiveShadow = !glows;
    mesh.userData.shared = true;
    mesh.computeBoundingSphere();
  });
  show(prop.node, light ? 'paint' : 'all');
  if (light) show(full.node, 'glow');
}
