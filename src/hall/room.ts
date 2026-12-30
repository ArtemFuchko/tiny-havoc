import * as THREE from 'three';
import { seenStep, stepOf, unveilings } from '../career/hall';
import type { World } from '../career/worlds';
import { gaze } from '../core/camera';
import { damp } from '../core/math';
import { aimSun, scene, setMood, view, type Mood } from '../core/renderer';
import { lookOf } from '../garage/profile';
import { loadProps, put, sharpen, spot, type PropName, type Props } from '../maps/kit';
import { empty, within, world as map } from '../maps/world';
import { ORDER } from '../town/layout';
import { paper } from '../town/party';
import { fetchFigure } from '../secret/figure';
import { animalOf } from '../secret/builds';
import { allCaught, anyCaught } from '../secret/finds';
import { isLoaded } from '../vehicles/library';
import { createModel, type CarModel } from '../vehicles/model';
import { DRUM, GUEST, PLINTH, SPOTS, type Spot } from './places';
import { forgetStatues, specOf, statueOf } from './statues';
import { LOW, dropToken, tokenOf, updateToken, type Token } from './tokens';
import { endUnveiling, isUnveiling, unveil, updateUnveiling } from './unveil';

// The hall of triumph stands high above the town and is only there while its tab is open: one room for every world, the statue of the chosen car in front.
const UP = 1200;
const AIR: Mood = { haze: '#2a2270', near: 60, far: 160, sky: '#fff0dc', ground: '#8f6fb8', ambient: 1.75, sun: '#fff0d0', power: 2.5 };
const EYE = new THREE.Vector3(16.5, 6.1, 0);
const LOOKS_AT = new THREE.Vector3(0.6, 1.75, 0);

const hall = new THREE.Group();
hall.position.y = UP;
hall.visible = false;
scene.add(hall);
const [shell, things, drum] = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
hall.add(shell, things, drum);

let props: Props | null = null;
let room: World | null = null;
let chosen = '';
let guest: CarModel | null = null;
let sway = 0;
/** One car of the room: its plinth, what stands on it and the cloth over it. They glide to their places. */
interface Stand { group: THREE.Group; plinth: THREE.Group; statue: THREE.Group; cloth: THREE.Group; goal: Spot; step: number; token: Token | null }
const stands = new Map<string, Stand>();

export const isHall = (): boolean => hall.visible;

function piece(name: PropName, y = 0): THREE.Group {
  const group = new THREE.Group();
  within(group, () => props && put(props, name, [spot(0, y, 0, 1)]));
  return group;
}

function standOf(car: string): Stand {
  const known = stands.get(car);
  if (known) return known;
  const group = new THREE.Group();
  const [statue, cloth] = [new THREE.Group(), piece('hall_cloth')];
  statue.position.y = cloth.position.y = PLINTH;
  cloth.visible = false;
  const plinth = piece('hall_plinth');
  group.add(plinth, statue, cloth);
  things.add(group);
  const stand: Stand = { group, plinth, statue, cloth, goal: SPOTS[0] as Spot, step: -1, token: null };
  stands.set(car, stand);
  return stand;
}

/** Who stands in the room: the chosen car in front, behind it every car that has a statue here. After the first golden penguin all eight have a place, it tells who still has one to catch. */
function draw(jump = false): void {
  if (!props || !room) return;
  const world = room;
  const golden = anyCaught(world.id);
  const others = ORDER.filter((car) => car !== chosen && (golden || stepOf(car, world) > 0));
  const here = [chosen, ...others];
  for (const [car, { group }] of stands) group.visible = here.includes(car);
  here.forEach((car, i) => {
    const fresh = !stands.has(car);
    const stand = standOf(car);
    stand.goal = SPOTS[i] as Spot;
    if (fresh || jump) settle(stand, 1);
    const step = isUnveiling() && car === chosen ? stepOf(car, world) : seenStep(car, world);
    if (step !== stand.step) {
      stand.statue.clear();
      const statue = statueOf(car, step, () => hall.visible && draw());
      if (statue) stand.statue.add(statue);
      stand.step = statue || !step ? step : -1;
    }
    if (golden) setToken(stand, tokenOf(car, world, step ? 'statue' : car === chosen ? 'cloth' : 'low', stand.goal.turn, stand.token));
    stand.plinth.scale.y = !step && car !== chosen ? LOW : 1;
    if (isUnveiling() && car === chosen) return;
    stand.cloth.visible = seenStep(car, world) < stepOf(car, world) || (step === 0 && car === chosen);
    stand.statue.visible = !stand.cloth.visible;
  });
}

function setToken(stand: Stand, token: Token | null): void {
  if (token && token !== stand.token) stand.group.add(token.root);
  stand.token = token;
}

function settle({ group, goal }: Stand, share: number): void {
  const { position, rotation } = group;
  position.set(position.x + (goal.x - position.x) * share, position.y + (goal.y - position.y) * share, position.z + (goal.z - position.z) * share);
  rotation.y += ((goal.turn * Math.PI) / 180 - rotation.y) * share;
}

/** Opens the hall, or another room or car in it. */
export async function showHall(world: World, car: string): Promise<void> {
  const moved = world !== room;
  if (moved || car !== chosen) endUnveiling();
  [room, chosen] = [world, car];
  map.visible = false;
  hall.visible = true;
  hall.add(paper);
  setMood(AIR);
  if (!props) {
    const all = await loadProps(['hallroom']);
    if (!props) {
      props = all;
      within(shell, () => put(all, 'hall_room', [spot(0, 0, 0, 1)]));
      within(drum, () => put(all, 'hall_drum', [spot(DRUM.x, DRUM.y, DRUM.z, 1, DRUM.turn)]));
    }
  }
  if (anyCaught(world.id)) await fetchFigure(animalOf(world.id));
  if (!hall.visible || room !== world) return;
  sharpen(['hall_room', animalOf(world.id)]);
  drum.visible = allCaught(world.id);
  draw(moved);
}

export function closeHall(): void {
  if (!hall.visible) return;
  hall.visible = false;
  endUnveiling();
  sharpen([]);
  dropGuest();
  for (const { group, statue, token } of stands.values()) {
    if (token) dropToken(token);
    statue.clear();
    empty(group);
    group.removeFromParent();
  }
  stands.clear();
  forgetStatues();
  room = null;
}

function dropGuest(): void {
  guest?.root.removeFromParent();
  guest?.dispose();
  guest = null;
}

/** Shows the new statue of the chosen car; `onDone` is called when it stands there for everybody to see. */
export function showNew(onDone: () => void): boolean {
  if (!room || !props || isUnveiling() || !unveilings(room).includes(chosen)) return false;
  const stand = standOf(chosen);
  settle(stand, 1);
  dropGuest();
  if (isLoaded(specOf(chosen))) {
    guest = createModel(specOf(chosen), lookOf(chosen), true);
    guest.exhaust.set(0.6);
    things.add(guest.root);
  }
  // The cloth leaves its plinth, so it moves through the room on its own.
  const { cloth, group, statue } = stand;
  things.add(cloth);
  cloth.position.set(group.position.x, group.position.y + PLINTH, group.position.z);
  cloth.rotation.y = group.rotation.y;
  cloth.visible = true;
  unveil({ cloth, statue, guest: guest?.root ?? null, stop: GUEST, at: new THREE.Vector3(group.position.x, group.position.y + PLINTH, group.position.z) }, () => {
    group.add(cloth);
    cloth.position.set(0, PLINTH, 0);
    cloth.rotation.y = 0;
    dropGuest();
    onDone();
    draw();
  });
  draw();
  return true;
}

export function updateHall(dt: number): void {
  if (!hall.visible) return;
  for (const [car, stand] of stands) {
    settle(stand, damp(6, dt));
    if (stand.token) updateToken(stand.token, dt, isUnveiling() && car === chosen);
  }
  updateUnveiling(dt);
  sway += dt;
  const narrow = view.width < view.height ? 1.7 : 1;
  const eye = EYE.clone().multiplyScalar(narrow);
  eye.z += Math.sin(sway * 0.22) * 1.6;
  gaze(eye.setY(eye.y + UP), LOOKS_AT.clone().setY(LOOKS_AT.y + UP), 36);
  aimSun(0, 0, UP);
}
