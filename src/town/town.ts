import * as THREE from 'three';
import { scene, setMood, type Mood } from '../core/renderer';
import { lookOf } from '../garage/profile';
import { WORLDS, worldDone, type World } from '../career/worlds';
import { moodNow } from '../maps/circuit';
import { groundReady } from '../maps/ground';
import { loadProps, put, setOf, spot, type Place, type PropName, type Props } from '../maps/kit';
import { empty, within, world } from '../maps/world';
import { isLoaded, loadCar } from '../vehicles/library';
import { createModel, type CarModel } from '../vehicles/model';
import { SPECS } from '../vehicles/specs';
import { FURNITURE, LIFT, LOTS, SQUARE, lotOf } from './layout';
import { celebrate, endParty, paper, updateParty } from './party';
import { GARAGE, PARKING, SIZE, STAGES, hasEverything, plotsEdition, stageOf, thingsOf, waiting, type Placed } from './plots';
import { buildStreets, markPlace } from './streets';
import { ownThings, thingOf, type ThingId } from './things';

// The town of the player: it stands high above the maps and takes their place in the menu.
export const UP = 600;
export const FLOOR = UP + LIFT + 0.02; // of the plots
const AIR: Mood = { haze: '#bfe2f2', near: 170, far: 460, sky: '#eef6ff', ground: '#a9b56c', ambient: 1.75, sun: '#ffedc8', power: 3 };
const CLOSE = 30; // metres around the plot in sight where everything is drawn with all its details
const ADMIRE = 2600; // milliseconds a new roof stays on while the player builds
const WHITE = new Set(['Cute', 'Drifter', 'Speedster']); // cars with white fences

const town = new THREE.Group();
town.position.y = UP;
town.visible = false;
scene.add(town);
const [streets, stuff, fresh, garage] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()];
/** The thing in the hand of the player, see scenes/townHand. */
export const hand = new THREE.Group();
town.add(streets, stuff, fresh, garage, hand, paper);

let props: Props | null = null;
let here = ''; // the car whose plot is in sight
let hidden = -1; // number of the thing that is in the hand
let open = false; // the roof is off, so one can look inside
let bare = false; // what stands in front of the car is hidden, because the camera comes close
let ready: Promise<unknown> | null = null;
let drawn = -1; // edition of the plots that stands there
const asked = new Set<ThingId>(); // models that have been sent for

export const isTown = (): boolean => town.visible;

type List = Map<PropName, Place[]>;
const note = (list: List, name: PropName, place: Place): void => void list.set(name, [...(list.get(name) ?? []), place]);
const placeOf = ({ x, z }: { x: number; z: number }, { id, x: dx, z: dz, turn }: Placed): Place => spot(x + dx, LIFT + 0.02, z + dz, thingOf(id)?.size ?? 1, turn * 90);

function fences(list: List, { x, z }: { x: number; z: number }, name: PropName): void {
  const [w, d] = [SIZE.x / 2 - 0.05, SIZE.z / 2 - 0.05];
  for (let i = 0; i < 9; i++) {
    note(list, name, spot(x - w + 1 + i * 2, LIFT, z - d, 1, 90));
    if (i > 0) note(list, name, spot(x - w + 1 + i * 2, LIFT, z + d, 1, 90));
  }
  for (let i = 0; i < 8; i++) {
    note(list, name, spot(x - w, LIFT, z - d + 1 + i * 2, 1));
    if (i > 3) note(list, name, spot(x + w, LIFT, z - d + 1 + i * 2, 1));
  }
}

const KINDS = STAGES.map(({ id }) => id);
const partOf = (car: string, kind: string): PropName => `${car.toLowerCase()}_${kind}` as PropName;

/** Puts everything that stands in the town in its place. What is close to the plot in sight has all its details. */
function draw(): void {
  if (!props) return;
  const all = props;
  drawn = plotsEdition();
  const missing = placedNow().filter((id) => !all.has(id) && !asked.has(id)); // presents, or things on a plot that has not been in sight yet
  missing.forEach((id) => asked.add(id));
  if (missing.length) void fetchThings(missing).then(() => town.visible && draw());
  [stuff, fresh, garage].forEach(empty);
  endParty();
  const [near, far]: [List, List] = [new Map(), new Map()];
  const middle = lotOf(here);
  for (const [name, places] of FURNITURE) for (const place of places) note(Math.hypot(place.x - middle.x, place.z - middle.z) < CLOSE ? near : far, name, place);
  for (const lot of LOTS) {
    const list = lot.car === here ? near : far;
    const stage = stageOf(lot.car);
    if (stage) fences(list, lot, WHITE.has(lot.car) ? 'whitefence' : 'woodfence');
    if (lot.car !== here) KINDS.slice(0, stage).forEach((kind) => note(list, partOf(lot.car, kind), spot(lot.x + GARAGE.x, LIFT + 0.05, lot.z + GARAGE.z, 1)));
    const away = (z: number, i: number): boolean => lot.car === here && (i === hidden || (bare && z > PARKING.z + 1.4));
    thingsOf(lot.car).forEach((placed, i) => !away(placed.z, i) && note(list, placed.id, placeOf(lot, placed)));
  }
  // The cups that have been won share the podium.
  const cups: PropName[] = WORLDS.filter(worldDone).map(({ id }) => `cup_${id}` as const);
  if (hasEverything()) cups.push('cup_town');
  cups.forEach((cup, i) => note(near, cup, spot(SQUARE.x + (i - (cups.length - 1) / 2) * 1.3, LIFT + 1.24, SQUARE.z - (i - (cups.length - 1) / 2) * 1.3, cups.length > 2 ? 0.8 : 1, -45)));
  within(stuff, () => {
    for (const lot of LOTS) if (!stageOf(lot.car)) markPlace(lot.x + GARAGE.x, lot.z + GARAGE.z, 6.6, 5.8, LIFT + 0.04);
    for (const [name, places] of near) if (all.has(name)) put(all, name, places);
    for (const [name, places] of far) if (all.has(name)) put(all, name, places, true);
  });
  drawGarage(all);
}

/** The garage in sight has a group of its own: its roof can go away. */
function drawGarage(all: Props): void {
  const { x, z } = lotOf(here);
  garage.position.set(x + GARAGE.x, LIFT + 0.05, z + GARAGE.z);
  within(garage, () => KINDS.slice(0, stageOf(here)).filter((kind) => all.has(partOf(here, kind))).forEach((kind) => put(all, partOf(here, kind), [spot(0, 0, 0, 1)]).forEach((mesh) => (mesh.userData.kind = kind))));
  showRoof();
}
const showRoof = (): void => garage.children.forEach((o) => (o.visible = !(open && o.userData.kind === 'roof')));

/** Everything the plots need; the things of a shelf are fetched when it opens. */
async function fetchThings(ids: readonly PropName[]): Promise<void> {
  const sets = [...new Set([...ids, 'tank_walls', 'drifter_walls', 'cottage', 'tree'].map((id) => setOf(id as PropName)))];
  await Promise.allSettled(sets.map((set) => loadProps([set]))); // a file that does not come leaves a gap, not an empty town
  props = await loadProps([]);
}
const placedNow = (): ThingId[] => LOTS.flatMap(({ car }) => thingsOf(car).map(({ id }) => id));
/** The own things of a car and what waits for a place, before the shelf with them opens. */
export const fetchShelf = (car: string, more: readonly ThingId[] = []): Promise<void> => fetchThings([...ownThings(car), ...waiting(car)].map(({ id }) => id).concat(more));

/** Resolves when the town can be seen. */
export function townReady(): Promise<unknown> {
  if (!ready) {
    within(streets, buildStreets);
    ready = Promise.allSettled([fetchThings([...placedNow(), ...(worldDone(WORLDS[1] as World) ? ['cup_yard' as const] : [])]), groundReady()]).then(draw);
  }
  return ready;
}

// ---------- the other cars ----------
const parked = new Map<string, { model: CarModel; look: string }>();
/** Every car waits in front of its own garage, the chosen one belongs to the showroom. */
function park(): void {
  for (const spec of SPECS) {
    const look = JSON.stringify(lookOf(spec.name));
    let car = parked.get(spec.name);
    if (car && car.look !== look) {
      town.remove(car.model.root);
      car.model.dispose();
      parked.delete(spec.name);
      car = undefined;
    }
    if (!car && spec.name !== here && isLoaded(spec)) {
      const model = createModel(spec, lookOf(spec.name));
      const { x, z } = lotOf(spec.name);
      model.root.position.set(x + PARKING.x, LIFT + 0.08, z + PARKING.z);
      model.exhaust.set(0);
      model.detail.near.forEach((o) => (o.visible = false));
      model.detail.far.forEach((o) => (o.visible = true));
      town.add(model.root);
      parked.set(spec.name, { model, look });
    } else if (!car && spec.name !== here) void loadCar(spec).then(() => town.visible && park());
    if (car) car.model.root.visible = spec.name !== here;
  }
}

/** Where the chosen car stands. */
export function parkingOf(car: string): { x: number; y: number; z: number } {
  const { x, z } = lotOf(car);
  return { x: x + PARKING.x, y: UP + LIFT + 0.06, z: z + PARKING.z };
}

/** Swaps the map for the town and back. */
export function showTown(on: boolean): void {
  if (on) void townReady();
  if (town.visible !== on || world.visible === on) setMood(on ? AIR : moodNow());
  town.visible = on;
  world.visible = !on;
}

/** Another plot comes into sight, or its roof goes off. `inHand` is the number of a thing that is being moved. */
export function visit(car: string, look = false, inHand = -1, close = false): void {
  open = look;
  if (car === here && inHand === hidden && close === bare && drawn === plotsEdition()) return showRoof();
  [here, hidden, bare] = [car, inHand, close];
  draw();
  park();
}
/** Something new has been built: it grows while paper flies. */
export function party(what: { stage: string } | { placed: Placed }, loud = true): void {
  if (!props) return;
  const all = props;
  const lot = lotOf(here);
  if ('stage' in what) {
    draw();
    const parts = garage.children.filter((o) => o.userData.kind === what.stage);
    garage.remove(...parts);
    fresh.position.copy(garage.position);
    fresh.add(...parts);
    parts.forEach((o) => (o.visible = true));
    const car = here;
    if (what.stage === 'roof') setTimeout(() => car === here && open && draw(), ADMIRE); // then it goes off again
    return celebrate(fresh, garage.position.x, LIFT + 1, garage.position.z);
  }
  const at = placeOf(lot, what.placed);
  hidden = thingsOf(here).findIndex(({ id, x, z }) => id === what.placed.id && x === what.placed.x && z === what.placed.z);
  draw();
  hidden = -1;
  fresh.position.set(at.x, at.y, at.z);
  within(fresh, () => put(all, what.placed.id, [{ ...at, x: 0, y: 0, z: 0 }]));
  celebrate(fresh, at.x, LIFT + 1, at.z, loud);
}

/** Shows the thing in the hand with the ground it needs: green when it fits. */
export function holdUp(placed: Placed | null, good: boolean): void {
  empty(hand);
  if (!placed || !props?.has(placed.id)) return;
  const all = props;
  const lot = lotOf(here);
  const [l, r, b, f] = thingOf(placed.id)?.box ?? [0, 0, 0, 0];
  within(hand, () => put(all, placed.id, [spot(0, 0.12, 0, thingOf(placed.id)?.size ?? 1)]));
  const field = new THREE.Mesh(new THREE.PlaneGeometry(r - l + 0.3, f - b + 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: good ? '#7dff4a' : '#ff3a2a', transparent: true, opacity: 0.62, depthWrite: false }));
  field.position.set((l + r) / 2, 0.07, (b + f) / 2);
  hand.add(field);
  hand.position.set(lot.x + placed.x, LIFT + 0.02, lot.z + placed.z);
  hand.rotation.y = (placed.turn * Math.PI) / 2;
}

export function updateTown(dt: number): void {
  if (!town.visible) return;
  updateParty(dt);
}
