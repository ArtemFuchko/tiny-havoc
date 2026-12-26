import * as THREE from 'three';
import { loadPicture, loadShape } from '../core/models';
import { reflections } from '../core/renderer';
import { addGrain } from './detail';
import { add } from './world';

// Things from `art/props`. One paint picture per set, copies of a prop share one draw call.
const SETS = {
  tools: ['chest', 'can', 'wrench', 'screwdriver', 'hammer'],
  parts: ['tyres', 'engine', 'plug', 'nut', 'bolt', 'gear', 'battery', 'lamp', 'jack'],
  redcar: ['redcar'],
  street: ['hydrant', 'cone', 'coffee', 'bin', 'post'],
  winter: ['snowman', 'mitten', 'sled', 'shovel', 'fir', 'snowballs'],
  xmas: ['xtree', 'gift_red', 'gift_blue', 'gift_green', 'gift_violet', 'cane', 'xlamp', 'xfence'],
  cabins: ['cabin', 'chalet', 'beacon', 'xarch'],
  boot: ['boot'],
  bluecar: ['bluecar'],
  houses: ['redhouse', 'bluehouse', 'shop'],
  books: ['book_red', 'book_blue', 'book_green', 'book_orange', 'book_violet', 'textbook', 'notebook'],
  desk: ['pencil', 'pencil_red', 'eraser', 'sharpener', 'cup', 'desklamp', 'clock'],
  school: ['globe', 'apple', 'calculator', 'glue', 'scissors', 'paperball', 'tape', 'plane'],
  case: ['pencilcase', 'ruler', 'ink'],
  homeold: ['junk', 'oldbeam', 'oldgate', 'oldbench', 'oldsofa', 'oldshelf', 'oldtank', 'oldlamp'],
  homenew: ['homebin', 'gate', 'bench', 'sign', 'sign_on', 'sign_off', 'turntable'],
  homesoft: ['tiles', 'sofa', 'rug', 'table', 'shelf', 'homelamp', 'garland'],
  aquarium: ['tank', 'fish_orange', 'fish_blue', 'fish_pink', 'fish_green', 'fish_purple'],
} as const;
type SetName = keyof typeof SETS;
/** Under the bright lamps of these maps full red turns pink, so the paint is a little darker. */
const DIM: Partial<Record<SetName, number>> = { redcar: 0.62, desk: 0.74, school: 0.84, books: 0.84, case: 0.84 };
export type PropName = (typeof SETS)[SetName][number];
/** The set a prop belongs to. */
export const setOf = (name: PropName): SetName => (Object.keys(SETS) as SetName[]).find((set) => (SETS[set] as readonly string[]).includes(name)) as SetName;
/** Where a copy stands: place, size, turn around the vertical axis, lean along and across, in degrees; `long` stretches it lengthwise. */
export interface Place { x: number; y: number; z: number; size: number; turn?: number; lean?: number; roll?: number; long?: number }
export const spot = (x: number, y: number, z: number, size: number, turn = 0, lean = 0, roll = 0): Place => ({ x, y, z, size, turn, lean, roll });

interface Prop { node: THREE.Object3D; paint: THREE.Material }
export type Props = ReadonlyMap<string, Prop>;
const arrived = new Map<string, Prop>();
const loading = new Map<SetName, Promise<void>>();
const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
glowing.userData.shared = true;

async function loadSet(set: SetName): Promise<void> {
  const [{ nodes }, map, data] = await Promise.all([loadShape(`maps/${set}`), loadPicture(`maps/${set}_color`, true), loadPicture(`maps/${set}_data`, false)]);
  const paint = addGrain(new THREE.MeshStandardMaterial({ map, roughnessMap: data, metalnessMap: data, roughness: 1, metalness: 1, envMap: reflections, envMapIntensity: 0.6 }));
  paint.color.setScalar(DIM[set] ?? 1);
  paint.userData.shared = true;
  nodes.forEach((node, name) => arrived.set(name, { node, paint }));
}

/** The files are asked for once and stay in memory. */
export async function loadProps(sets: readonly SetName[]): Promise<Props> {
  await Promise.all(sets.map((set) => {
    const going = loading.get(set) ?? loadSet(set);
    loading.set(set, going);
    return going;
  }));
  return arrived;
}

const DEGREE = Math.PI / 180;
export const placing = ({ x, y, z, size, turn = 0, lean = 0, roll = 0, long = 1 }: Place): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(roll * DEGREE, turn * DEGREE, lean * DEGREE, 'YXZ')), new THREE.Vector3(size * long, size, size));

/** Puts copies of a prop on the map; `light` takes the version with fewer triangles. Returns its meshes; those that glow have `userData.glows`. */
export function put(props: Props, name: PropName, spots: readonly Place[], light = false): THREE.InstancedMesh[] {
  const prop = props.get(light ? `${name}_far` : name);
  const full = props.get(name);
  if (!prop || !full) throw new Error(`No such prop: ${name}`);
  const painted: THREE.InstancedMesh[] = [];
  const show = (node: THREE.Object3D, only: 'paint' | 'glow' | 'all'): void => node.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const glows = (o.material as THREE.Material).name === 'glow';
    if ((only === 'paint' && glows) || (only === 'glow' && !glows)) return;
    const mesh = add(new THREE.InstancedMesh(o.geometry as THREE.BufferGeometry, glows ? glowing : prop.paint, spots.length));
    spots.forEach((spot, i) => mesh.setMatrixAt(i, placing(spot).multiply(o.matrixWorld)));
    mesh.castShadow = mesh.receiveShadow = !glows;
    Object.assign(mesh.userData, { shared: true, glows });
    mesh.computeBoundingSphere();
    painted.push(mesh);
  });
  show(prop.node, light ? 'paint' : 'all');
  if (light) show(full.node, 'glow');
  return painted;
}
