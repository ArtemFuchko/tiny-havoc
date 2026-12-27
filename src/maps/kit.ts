import * as THREE from 'three';
import { loadPicture, loadShape } from '../core/models';
import { touchMode } from '../core/input';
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
  bigpresent: ['bigbox', 'bigskin'],
  hallroom: ['hall_room', 'hall_plinth', 'hall_cloth', 'hall_drum'],
  shots: ['shot_spike', 'shot_tyre', 'shot_heart', 'shot_ball', 'shot_rocket', 'shot_mine', 'shot_harpoon', 'shot_rope', 'shot_bomb', 'shot_plasma', 'shot_swap'],
  penguin: ['penguin', 'penguin_wing', 'penguin_print'],
  yardbig: ['workshop', 'lookout', 'yarch', 'bigpipe'],
  yardjunk: ['oldtruck', 'tyreheap', 'toolboxes', 'plankfence', 'yardblock', 'woodcrates', 'cup_yard', 'rimtyre', 'rimtyre_red', 'rimtyre_white'],
  weekthings: ['e_balloon', 'e_ufo', 'e_dino', 'e_duck', 'e_robot', 'e_arcade'],
  boot: ['boot'],
  bluecar: ['bluecar'],
  houses: ['redhouse', 'bluehouse', 'shop'],
  books: ['book_red', 'book_blue', 'book_green', 'book_orange', 'book_violet', 'textbook', 'notebook'],
  desk: ['pencil', 'pencil_red', 'eraser', 'sharpener', 'cup', 'desklamp', 'clock'],
  school: ['globe', 'apple', 'calculator', 'glue', 'scissors', 'paperball', 'tape', 'plane'],
  case: ['pencilcase', 'ruler', 'ink'],
  garagetank: ['tank_walls', 'tank_gate', 'tank_roof'],
  garagepirate: ['pirate_walls', 'pirate_gate', 'pirate_roof'],
  garagenightrider: ['nightrider_walls', 'nightrider_gate', 'nightrider_roof'],
  garagecute: ['cute_walls', 'cute_gate', 'cute_roof'],
  garagedrifter: ['drifter_walls', 'drifter_gate', 'drifter_roof'],
  garagespeedster: ['speedster_walls', 'speedster_gate', 'speedster_roof'],
  garagerebel: ['rebel_walls', 'rebel_gate', 'rebel_roof'],
  garagemilitary: ['military_walls', 'military_gate', 'military_roof'],
  townhouses: ['cottage', 'villa'],
  townshops: ['bakery', 'kiosk', 'watertower', 'fountain'],
  towngreen: ['tree', 'sapling', 'hedge', 'planter', 'parkbench', 'streetlamp', 'podium', 'cup_winter', 'cup_town', 'mailbox', 'woodfence', 'whitefence'],
  thingsshop: ['workbench', 'roadcone', 'starmat', 'partylights'],
  fences: ['f_tank', 'h_tank', 'g_tank', 'f_pirate', 'h_pirate', 'g_pirate', 'f_nightrider', 'h_nightrider', 'g_nightrider', 'f_cute', 'h_cute', 'g_cute', 'f_drifter', 'h_drifter', 'g_drifter', 'f_speedster', 'h_speedster', 'g_speedster', 'f_rebel', 'h_rebel', 'g_rebel', 'f_military', 'h_military', 'g_military'],
  rooftops: ['top_tank', 'top_pirate', 'top_nightrider', 'top_cute', 'top_drifter', 'top_speedster', 'top_rebel', 'top_military'],
  thingstank: ['t_crane', 't_scrap', 't_fire', 't_flag'],
  thingspirate: ['p_pool', 'p_light', 'p_chest', 'p_pier', 'p_cannon', 'p_sail'],
  thingsnightrider: ['n_lift', 'n_disco', 'n_bolt', 'n_speakers', 'n_dj', 'n_lamp'],
  thingscute: ['c_carousel', 'c_icecream', 'c_parasol', 'c_lollies', 'c_choco', 'c_arch'],
  thingsdrifter: ['d_pad', 'd_tower', 'd_rack', 'd_lift', 'd_traffic', 'd_drinks'],
  thingsspeedster: ['s_rocket', 's_pump', 's_drums', 's_podium', 's_arch', 's_turbo'],
  thingsrebel: ['r_fire', 'r_tent', 'r_tower', 'r_kayak', 'r_hammock', 'r_crates'],
  thingsmilitary: ['m_radar', 'm_drone', 'm_sacks', 'm_tent', 'm_light', 'm_drop'],
} as const;
export type SetName = keyof typeof SETS;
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
const looks = new Map<SetName, { paint: THREE.MeshStandardMaterial; small: THREE.Texture }>();
const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
glowing.userData.shared = true;

async function loadSet(set: SetName): Promise<void> {
  const [{ nodes }, map, data] = await Promise.all([loadShape(`maps/${set}`), loadPicture(`maps/${set}_color`, true), loadPicture(`maps/${set}_data`, false)]);
  const paint = addGrain(new THREE.MeshStandardMaterial({ map, roughnessMap: data, metalnessMap: data, roughness: 1, metalness: 1, envMap: reflections, envMapIntensity: 0.6 }));
  paint.color.setScalar(DIM[set] ?? 1);
  paint.userData.shared = true;
  looks.set(set, { paint, small: map });
  nodes.forEach((node, name) => arrived.set(name, { node, paint }));
}

/** Sets with a second picture, twice as large, for what a player looks at from close by. Phones do without it: their screens are too small to show the difference. */
const LARGE: ReadonlySet<SetName> = new Set((Object.keys(SETS) as SetName[]).filter((set) => /^(garage|things)|^(bigpresent|hallroom|penguin|shots|fences|rooftops|towngreen|townhouses|townshops)$/.test(set)));
const large = new Map<SetName, THREE.Texture | null>(); // null: still on its way
/** Large pictures for the sets of these props, and only for them: the others give their memory back. */
export function sharpen(names: readonly PropName[]): void {
  if (touchMode) return;
  const sets = new Set(names.map(setOf).filter((set) => LARGE.has(set) && looks.has(set)));
  for (const [set, picture] of large) {
    const look = looks.get(set);
    if (sets.has(set) || !look) continue;
    look.paint.map = look.small;
    picture?.dispose();
    large.delete(set);
  }
  for (const set of sets) {
    if (large.has(set)) continue;
    large.set(set, null);
    void loadPicture(`maps/${set}_sharp`, true).then((picture) => {
      const look = looks.get(set);
      if (large.get(set) !== null || !look) return picture.dispose(); // nobody looks any more
      large.set(set, picture);
      look.paint.map = picture;
    }, () => large.delete(set));
  }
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

/** Puts copies of a prop on the map, on a place of the ground or by a matrix; `light` takes the version with fewer triangles. Returns its meshes; those that glow have `userData.glows`. */
export function put(props: Props, name: PropName, spots: readonly (Place | THREE.Matrix4)[], light = false): THREE.InstancedMesh[] {
  const prop = props.get(light ? `${name}_far` : name);
  const full = props.get(name);
  if (!prop || !full) throw new Error(`No such prop: ${name}`);
  const painted: THREE.InstancedMesh[] = [];
  const show = (node: THREE.Object3D, only: 'paint' | 'glow' | 'all'): void => node.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const glows = (o.material as THREE.Material).name === 'glow';
    if ((only === 'paint' && glows) || (only === 'glow' && !glows)) return;
    const mesh = add(new THREE.InstancedMesh(o.geometry as THREE.BufferGeometry, glows ? glowing : prop.paint, spots.length));
    spots.forEach((spot, i) => mesh.setMatrixAt(i, (spot instanceof THREE.Matrix4 ? spot.clone() : placing(spot)).multiply(o.matrixWorld)));
    mesh.castShadow = mesh.receiveShadow = !glows;
    Object.assign(mesh.userData, { shared: true, glows });
    mesh.computeBoundingSphere();
    painted.push(mesh);
  });
  show(prop.node, light ? 'paint' : 'all');
  if (light) show(full.node, 'glow');
  return painted;
}
