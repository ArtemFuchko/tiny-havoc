import * as THREE from 'three';
import { loadPicture, loadShape } from '../core/models';
import { touchMode } from '../core/input';
import { AHEAD, inTurn, sooner } from '../core/queue';
import { reflections } from '../core/renderer';
import { addGrain } from './detail';
import { snowed } from './snowed';
import { add } from './world';

// Things from `art/props`. One paint picture per set, copies of a prop share one draw call.
const SETS = {
  winter: ['snowman', 'sled', 'fir'],
  xmas: ['xtree', 'gift_red', 'gift_blue', 'gift_green', 'gift_violet', 'cane', 'xlamp', 'xfence'],
  cabins: ['cabin', 'chalet', 'beacon', 'xarch'],
  bigpresent: ['bigbox', 'bigskin'],
  bowling: ['host', 'host_arm', 'host_hat', 'pin', 'pin_bucket'],
  hallprops: ['hall_cloth', 'hall_trim', 'hall_star', 'hall_band', 'hall_pole', 'hall_pennant', 'hall_drum'],
  halls: ['hw_plinth', 'hw_riser', 'hy_plinth', 'hy_riser', 'hj_plinth', 'hj_riser', 'hj_coils'],
  shots: ['shot_spike', 'shot_tyre', 'shot_heart', 'shot_ball', 'shot_rocket', 'shot_mine', 'shot_harpoon', 'shot_rope', 'shot_bomb', 'shot_plasma', 'shot_swap'],
  penguin: ['penguin', 'penguin_head', 'penguin_eyes', 'penguin_laugh', 'penguin_wing', 'penguin_foot', 'penguin_scarf', 'penguin_print', 'penguin_snow'],
  raccoon: ['raccoon', 'raccoon_head', 'raccoon_eyes', 'raccoon_laugh', 'raccoon_arm', 'raccoon_leg', 'raccoon_tail', 'raccoon_ends', 'raccoon_wrench', 'raccoon_tyre', 'raccoon_paw', 'raccoon_oil'],
  sloth: ['sloth', 'sloth_head', 'sloth_eyes', 'sloth_laugh', 'sloth_arm', 'sloth_leg', 'sloth_ends', 'sloth_leaf', 'sloth_print', 'sloth_moss'],
  yardbig: ['workshop', 'lookout', 'yarch', 'bigpipe'],
  yardjunk: ['oldtruck', 'tyreheap', 'toolboxes', 'plankfence', 'yardblock', 'woodcrates', 'cup_yard', 'rimtyre', 'rimtyre_red', 'rimtyre_white'],
  junglestunts: ['shroom_cap', 'shroom_stem', 'nut', 'nut_half'],
  junglemonkey: ['monkey', 'monkey_arm', 'monkey_dance', 'toll_tree'],
  junglebeasts: ['elephant_body', 'elephant_head', 'elephant_trunk', 'snake_head', 'snake_lids', 'snake_eyes', 'snake_tail'],
  junglebig: ['treehouse', 'flower_arch', 'wateringcan', 'nutgate', 'cup_jungle'],
  junglegreen: ['palm', 'jungletree', 'bananas', 'hibiscusbush', 'bamboos', 'giantfern', 'canelamp', 'fencepost', 'idol'],
  junglegarden: ['j_torch', 'j_lights', 'j_bridge', 'j_table', 'j_arch', 'j_drums'],
  junglepark: ['j_swing', 'j_slide', 'j_fountain', 'j_hill'],
  junglerows: ['j_hedge', 'j_fence', 'j_shroom', 'j_stone', 'j_reed', 'j_lily'],
  junglecentre: ['bloom_pot', 'bloom_stem', 'bloom_bud', 'bloom_head', 'ladybird'],
  junglehouses: ['hut', 'stilthouse'],
  shopsjungle: ['shop_juice', 'shop_hats', 'shop_flowers', 'shop_drums'],
  wildtank: ['a_catapult', 'a_totem', 'a_raft', 'a_skull'],
  wildnight: ['a_glowshroom', 'a_djbar', 'a_flamingo', 'a_petalbed'],
  wilddrift: ['a_tyreswing', 'a_cobra', 'a_jetcanoe', 'a_volcano'],
  wildrebel: ['a_treecamp', 'a_croc', 'a_hideout', 'a_copter'],
  weekthings: ['e_balloon', 'e_ufo', 'e_dino', 'e_duck', 'e_robot', 'e_arcade'],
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
  yardrows: ['k_bloom', 'k_tyre_red', 'k_tyre_white', 'k_post', 'k_stone', 'k_reed', 'k_lily', 'k_span'],
  yardwash: ['wash_hall', 'wash_front', 'wash_brush', 'wash_roll'],
  yardpress: ['press_frame', 'press_plate', 'scrapcubes', 'scrapcube'],
  yardtruck: ['dump_truck', 'dump_bed', 'dump_load'],
  yardoil: ['pump_base', 'pump_beam', 'oil_tank', 'leap_end'],
  superspeedster: ['sp_flame_a', 'sp_flame_b', 'sp_ember', 'sp_pipe'],
  supertank: ['tk_plate', 'tk_spike', 'tk_corner'],
  supernightrider: ['nr_bar', 'nr_corner', 'nr_bolt_a', 'nr_bolt_b'],
  superdrifter: ['dr_puff_a', 'dr_puff_b', 'dr_puff_c', 'dr_wheel'],
  superpirate: ['pi_rail', 'pi_coin', 'pi_gem', 'pi_skull', 'pi_heap'],
  supercute: ['cu_heart_a', 'cu_heart_b', 'cu_heart_c', 'cu_sweet', 'cu_star', 'cu_corner'],
  superrebel: ['re_beam', 're_lug', 're_corner'],
  supermilitary: ['mi_leaves_a', 'mi_leaves_b', 'mi_bomb', 'mi_corner'],
  towncars: ['van', 'snowplough', 'van_wheel', 'plough_back', 'plough_front'],
  towncentre: ['tower_base', 'tower_tyres', 'tower_band', 'tower_top', 'towtruck', 'tow_wheel'],
  shopsyard: ['shop_tyres', 'shop_paint', 'shop_parts', 'shop_cafe'],
  shopswinter: ['shop_cocoa', 'shop_skates', 'shop_gifts', 'shop_ginger'],
  thingsyard: ['y_bridge', 'y_mound', 'y_hill', 'y_rosearch', 'y_gearlamp', 'y_bulbs', 'y_bed', 'y_fountain', 'y_picnic'],
  winterrows: ['n_hedge', 'n_wall_a', 'n_wall_b', 'n_icepost', 'n_stone', 'n_reed'],
  wintergarden: ['w_lights', 'w_candle', 'w_fire', 'w_bridge', 'w_mound', 'w_slide', 'w_arch', 'w_fountain', 'w_igloo', 'w_bear'],
  snowroofs: ['snow_tank', 'snow_pirate', 'snow_nightrider', 'snow_cute', 'snow_drifter', 'snow_speedster', 'snow_rebel', 'snow_military'],
  icetank: ['i_plough', 'i_fort', 'i_ship', 'i_cave'],
  icenight: ['i_rink', 'i_flake', 'i_igloo', 'i_cocoa'],
  icedrift: ['i_circle', 'i_snowgun', 'i_ramp', 'i_stove'],
  icerebel: ['i_sauna', 'i_sleigh', 'i_hangar', 'i_station'],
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
export type PropName = (typeof SETS)[SetName][number];
/** The set a prop belongs to. */
export const setOf = (name: PropName): SetName => (Object.keys(SETS) as SetName[]).find((set) => (SETS[set] as readonly string[]).includes(name)) as SetName;
/** Where a copy stands: place, size, turn around the vertical axis, lean along and across, in degrees; `long` stretches it lengthwise. */
export interface Place { x: number; y: number; z: number; size: number; turn?: number; lean?: number; roll?: number; long?: number }
export const spot = (x: number, y: number, z: number, size: number, turn = 0, lean = 0, roll = 0): Place => ({ x, y, z, size, turn, lean, roll });

interface Prop { node: THREE.Object3D; paint: THREE.Material; set: SetName }
export type Props = ReadonlyMap<string, Prop>;
/** Props of a set that is here already, without waiting for it. */
export const arrivedProps = (set: SetName): Props | null => (looks.has(set) ? arrived : null);
const arrived = new Map<string, Prop>();
const loading = new Map<SetName, Promise<void>>();
const looks = new Map<SetName, { paint: THREE.MeshStandardMaterial; small: THREE.Texture; snow?: THREE.MeshStandardMaterial }>();
/** These have snow of their own, modelled and painted. */
const WHITE: ReadonlySet<SetName> = new Set(['winter', 'xmas', 'cabins', 'bigpresent', 'bowling', 'penguin', 'raccoon', 'sloth', 'wintergarden', 'winterrows', 'shopswinter', 'snowroofs', 'icetank', 'icenight', 'icedrift', 'icerebel']);
let snows = false;
let floor = 0;
/** From now on snow lies on everything that `put` places, until it is switched off. `y`: the height of the ground there. */
export const letItSnow = (on: boolean, y = floor): void => void ([snows, floor] = [on, y]);
function paintOf({ paint, set }: Prop, name: string): THREE.Material {
  const look = looks.get(set);
  if (!snows || !look || WHITE.has(set) || name.endsWith('_roof')) return paint; // roofs of garages get thick snow, see `snowroofs`
  return (look.snow ??= snowed(look.paint, floor));
}
const dressIn = (set: SetName, picture: THREE.Texture): void => [looks.get(set)?.paint, looks.get(set)?.snow].forEach((look) => look && (look.map = picture));
const glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
glowing.userData.shared = true;

async function loadSet(set: SetName): Promise<void> {
  const [{ nodes }, map, data] = await Promise.all([loadShape(`maps/${set}`), loadPicture(`maps/${set}_color`, true), loadPicture(`maps/${set}_data`, false)]);
  const paint = addGrain(new THREE.MeshStandardMaterial({ map, roughnessMap: data, metalnessMap: data, roughness: 1, metalness: 1, envMap: reflections, envMapIntensity: 0.6 }));
  paint.userData.shared = true;
  looks.set(set, { paint, small: map });
  nodes.forEach((node, name) => arrived.set(name, { node, paint, set }));
}

/** Sets with a second picture, twice as large, for what a player looks at from close by. Phones do without it: their screens are too small to show the difference. */
const LARGE: ReadonlySet<SetName> = new Set((Object.keys(SETS) as SetName[]).filter((set) => /^(garage|things|ice|jungle|wild)|^(yardrows|winterrows|wintergarden|towncentre|towncars|yardwash|yardpress|yardtruck|yardoil|shopsyard|shopswinter|shopsjungle|snowroofs|bigpresent|bowling|halls|hallprops|penguin|raccoon|sloth|shots|fences|rooftops|towngreen|townhouses|townshops)$/.test(set)));
const large = new Map<SetName, THREE.Texture | null>(); // null: still on its way
/** Large pictures for the sets of these props, and only for them: the others give their memory back. */
export function sharpen(names: readonly PropName[]): void {
  if (touchMode) return;
  const sets = new Set(names.map(setOf).filter((set) => LARGE.has(set) && looks.has(set)));
  for (const [set, picture] of large) {
    const look = looks.get(set);
    if (sets.has(set) || !look) continue;
    dressIn(set, look.small);
    picture?.dispose();
    large.delete(set);
  }
  for (const set of sets) {
    if (large.has(set)) continue;
    large.set(set, null);
    void inTurn(AHEAD, () => loadPicture(`maps/${set}_sharp`, true)).then((picture) => {
      const look = looks.get(set);
      if (large.get(set) !== null || !look) return picture.dispose(); // nobody looks any more
      large.set(set, picture);
      dressIn(set, picture);
    }, () => large.delete(set));
  }
}

/** The files are asked for once and stay in memory. */
export async function loadProps(sets: readonly SetName[]): Promise<Props> {
  await Promise.all(sets.map((set) => {
    if (!looks.has(set)) sooner(`maps/${set}`);
    const going = loading.get(set) ?? loadSet(set);
    loading.set(set, going);
    going.catch(() => loading.delete(set)); // whoever asks again may have a better network
    return going;
  }));
  return arrived;
}

const DEGREE = Math.PI / 180;
const placing = ({ x, y, z, size, turn = 0, lean = 0, roll = 0, long = 1 }: Place): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(roll * DEGREE, turn * DEGREE, lean * DEGREE, 'YXZ')), new THREE.Vector3(size * long, size, size));

/** Puts copies of a prop on the map, on a place of the ground or by a matrix; `light` takes the version with fewer triangles, 'low' the one with the fewest where a prop has one. Returns its meshes; those that glow have `userData.glows`. */
export function put(props: Props, name: PropName, spots: readonly (Place | THREE.Matrix4)[], light: boolean | 'low' = false): THREE.InstancedMesh[] {
  const prop = (light === 'low' ? props.get(`${name}_low`) : undefined) ?? props.get(light ? `${name}_far` : name);
  const full = props.get(name);
  if (!prop || !full) throw new Error(`No such prop: ${name}`);
  const painted: THREE.InstancedMesh[] = [];
  const paint = paintOf(prop, name);
  const show = (node: THREE.Object3D, only: 'paint' | 'glow' | 'all'): void => node.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const glows = (o.material as THREE.Material).name === 'glow';
    if ((only === 'paint' && glows) || (only === 'glow' && !glows)) return;
    const mesh = add(new THREE.InstancedMesh(o.geometry as THREE.BufferGeometry, glows ? glowing : paint, spots.length));
    spots.forEach((spot, i) => mesh.setMatrixAt(i, (spot instanceof THREE.Matrix4 ? spot.clone() : placing(spot)).multiply(o.matrixWorld)));
    mesh.castShadow = mesh.receiveShadow = !glows;
    Object.assign(mesh.userData, { shared: true, glows, prop: light ? `${name} far` : name });
    mesh.computeBoundingSphere();
    painted.push(mesh);
  });
  show(prop.node, light ? 'paint' : 'all');
  if (light) show(full.node, 'glow');
  return painted;
}
