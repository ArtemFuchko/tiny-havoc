import * as THREE from 'three';
import { touchMode } from '../core/input';
import { LATER, NOW, inTurn } from '../core/queue';
import { scene, setMood } from '../core/renderer';
import { moodNow } from '../maps/circuit';
import { groundReady } from '../maps/ground';
import { letItSnow, loadProps, put, setOf, sharpen, spot, type Place, type PropName, type Props } from '../maps/kit';
import { empty, within, world } from '../maps/world';
import { hand, holdUp as showHeld } from './held';
import { lawnsGroup, layLawns, putAll, rowsOf, shoreOf } from './lawn';
import { plotsEdition } from './book';
import { centreModels, centreOf } from './centre';
import { drawingOf, linksOf, soilOf } from './drawings';
import { flakes, updateFlakes } from './flakes';
import { besides, furnitureOf } from './furniture';
import { fenceOf, partOf, partsOf, placeOf } from './garages';
import { glows, layGlows, noGlows } from './glows';
import { LIFT, bridges, lotOf, lots, type Lot } from './layout';
import { park } from './parked';
import { celebrate, endParty, paper, updateParty } from './party';
import { GARAGE, PARKING, SIZE, frontOf, piecesOf, rectOf, rightOf, type Placed } from './places';
import type { TownId } from './plans';
import { landOf, stageOf, thingsOf, waiting, type Step } from './plots';
import { layShades, shades } from './shade';
import { buildStreets, markPlace } from './streets';
import { strokeMesh } from './stroke';
import { ownThings, thingOf, type ThingId } from './things';
import { theme } from './theme';
import { topOf } from './tops';
import { startTraffic, traffic, trafficModels, updateTraffic } from './traffic';
import { inPicture, lookingAt } from './view';
import { townNow } from './which';
import type { Box } from './zones';

// The town of the player: it stands high above the maps and takes their place in the menu.
export const UP = 600;
export const FLOOR = UP + LIFT + 0.02; // of the plots
const CLOSE = touchMode ? 20 : 30; // metres around the plot in sight where everything is drawn with all its details
const LOW = touchMode ? 48 : 70; // ... and from here on with as few as possible
const REMOTE = touchMode ? 85 : 190; // metres from which nothing throws a shadow any more
const PARTS = 8; // slices of the land far away, those behind the camera are not drawn

const town = new THREE.Group();
town.position.y = UP;
town.visible = false;
scene.add(town);
const [streets, stuff, fresh, garage] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()];
const paved = new Map<TownId, THREE.Group>(); // the streets of every town that has been seen
town.add(streets, lawnsGroup, traffic, flakes, strokeMesh, stuff, fresh, garage, shades, glows, hand, paper);

let props: Props | null = null;
let here = ''; // the car whose plot is in sight
let hidden = -1; // number of the thing that is in the hand
const CAMERA = 19; // metres around the car that belong to the camera then
let bare = false; // what stands in front of the car is hidden, because the camera comes close
const ready = new Map<TownId, Promise<unknown>>();
let drawn = -1; // edition of the plots that stands there
const asked = new Set<PropName>(); // models that have been sent for

let shown: TownId = townNow();

export const isTown = (): boolean => town.visible;

type List = Map<PropName, Place[]>;
const note = (list: List, name: PropName, place: Place): void => void list.set(name, [...(list.get(name) ?? []), place]);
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
  const [near, far, low]: [List, List, List] = [new Map(), new Map(), new Map()];
  const middle = lotOf(here);
  const remote: List[] = Array.from({ length: PARTS }, () => new Map());
  // When the camera comes close to the car no tree may stand between both.
  const inTheWay = ({ x, z }: Place): boolean => bare && z > middle.z + PARKING.z + 1.4 && Math.hypot(x - middle.x - PARKING.x, z - middle.z - PARKING.z) < CAMERA;
  const furnish = (list: ReadonlyMap<PropName, readonly Place[]>): void => list.forEach((places, name) => places.forEach((place) => {
    if (inTheWay(place)) return;
    const [dx, dz] = [place.x - middle.x - 6, place.z - middle.z - 6]; // the picture shows what lies in front of the garage
    const away = Math.hypot(dx, dz);
    note(away < CLOSE ? near : away < LOW ? far : away < REMOTE ? low : (remote[Math.floor((Math.atan2(dz, dx) / (2 * Math.PI) + 0.5) * PARTS) % PARTS] as List), name, place);
  }));
  furnish(furnitureOf());
  bridges().forEach(({ x, z, turn }) => note(near, 'k_span', spot(x, 0.07, z, 1, turn)));
  layLawns(lots().map(({ car }) => ({ car, cells: soilOf(car), key: drawingOf(car).soil ?? '' })));
  for (const lot of lots()) {
    const { car, x, z } = lot;
    furnish(besides(car, landOf(car)));
    furnish(rowsOf(car, linksOf(car), thingsOf(car)));
    furnish(shoreOf(car, soilOf(car), drawingOf(car).soil ?? ''));
    const list = car === here ? near : far;
    fenceOf(lot).forEach(({ name, place }) => note(list, name, place));
    if (car !== here) for (const { name, place } of partsOf(car)) note(list, name, { ...place, x: place.x + x + GARAGE.x, y: place.y + LIFT + 0.05, z: place.z + z + GARAGE.z });
    const away = (placed: Placed, i: number): boolean => car === here && (i === hidden || (bare && (placed.z > PARKING.z + 1.4 || placed.on === 'drive')));
    thingsOf(car).forEach((placed, i) => !away(placed, i) && note(list, placed.id, placeOf(lot, placed)));
  }
  furnish(centreOf());
  const snowy = townNow() === 'winter';
  if (snowy) layGlows([near, far, low, ...remote], middle.x, middle.z);
  else noGlows();
  letItSnow(snowy, UP + LIFT);
  within(stuff, () => {
    for (const { car, x, z } of lots()) if (!stageOf(car)) markPlace(x + GARAGE.x, z + GARAGE.z, 6.6, 5.8, LIFT + 0.04);
    putAll(all, near);
    putAll(all, far, true);
    putAll(all, low, 'low');
    remote.forEach((list) => putAll(all, list, 'low', false));
  });
  drawGarage(all);
  letItSnow(false);
  startTraffic(all, UP + LIFT);
  flakes.visible = snowy;
  refine();
}

/** Arches and bridges only touch the ground with their feet. */
const hasShade = (id: string): boolean => {
  const one = thingOf(id);
  return !!one && !one.flat && !one.rule.drive && !one.rule.water;
};
/** What the plot in sight needs from close by: large pictures and soft shade under everything. */
function refine(): void {
  const lot = lotOf(here);
  const things = thingsOf(here).filter((_, i) => i !== hidden);
  sharpen(['tree', ...besides(here, landOf(here)).keys(), ...rowsOf(here, linksOf(here), []).keys(), ...shoreOf(here, soilOf(here), drawingOf(here).soil ?? '').keys(), ...[...partsOf(here), ...fenceOf(lot)].map(({ name }) => name), ...things.map(({ id }) => id)]);
  const on = (box: Box): { box: Box; y: number } => ({ box: [lot.x + box[0], lot.x + box[1], lot.z + box[2], lot.z + box[3]], y: LIFT + 0.045 });
  const garageBox: Box = [GARAGE.x - 3.6, GARAGE.x + 3.8, GARAGE.z - 3.2, GARAGE.z + 3.5];
  layShades([
    ...(stageOf(here) ? [on(garageBox), ...piecesOf(landOf(here)).map(({ x, z, turn }) => on(turn ? [x - 1, x + 1, z - 0.12, z + 0.12] : [x - 0.12, x + 0.12, z - 1, z + 1]))] : []),
    ...things.filter((placed) => hasShade(placed.id) && !(bare && placed.on === 'drive')).map((placed) => on(rectOf(placed))),
  ]);
}

/** The garage in sight has a group of its own: a new part of it grows while paper flies. */
function drawGarage(all: Props): void {
  const { x, z } = lotOf(here);
  garage.position.set(x + GARAGE.x, LIFT + 0.05, z + GARAGE.z);
  within(garage, () => partsOf(here).filter(({ name }) => all.has(name)).forEach(({ name, kind, place }) => put(all, name, [place]).forEach((mesh) => Object.assign(mesh.userData, { kind, name }))));
}

/** Everything the plots need; the things of a shelf are fetched when it opens. */
async function fetchThings(ids: readonly PropName[], turn = NOW): Promise<void> {
  const sets = [...new Set(ids.map(setOf))];
  await inTurn(turn, () => Promise.allSettled(sets.map((set) => loadProps([set])))); // a file that does not come leaves a gap, not an empty town
  props = await loadProps([]);
}
/** What always stands in the town. Of this only what is in the picture has to be there when the menu opens, or everything when the whole town is in sight. */
function fetchTown(car: string): Promise<void> {
  const seen = [furnitureOf(), besides(car, landOf(car))].flatMap((list) => [...list].filter(([, places]) => places.some(({ x, z }) => inPicture(car, x, z))).map(([name]) => name));
  const first = fetchThings([...seen, ...placedOn(lotOf(car))]);
  const others = placedNow();
  others.forEach((id) => asked.add(id));
  void fetchThings([...furnitureOf().keys(), ...besides(car, 0).keys(), 'k_span', ...others], LATER).then(() => (town.visible ? draw() : (drawn = -1)));
  return first;
}
/** Models of everything that stands on the plots now. Garages that have not been built are not fetched. */
const placedOn = (lot: Lot): PropName[] => [...thingsOf(lot.car).map(({ id }) => id), ...partsOf(lot.car).map(({ name }) => name), ...fenceOf(lot).map(({ name }) => name), ...rowsOf(lot.car, linksOf(lot.car), []).keys()];
const placedNow = (): PropName[] => lots().flatMap(placedOn).concat(centreModels(), trafficModels());
/** The garage and the own things of a car and what waits for a place, before the shelf with them opens. */
export const fetchShelf = (car: string, more: readonly ThingId[] = []): Promise<void> => fetchThings([...ownThings(car), ...waiting(car)].map(({ id }) => id).concat(partOf(car, 'walls'), more));

/** Resolves when the town of the player can be seen. */
export function townReady(car = here): Promise<unknown> {
  const id = townNow();
  if (!paved.has(id)) {
    const group = new THREE.Group();
    streets.add(group);
    paved.set(id, group);
    within(group, buildStreets);
  }
  paved.forEach((group, town) => (group.visible = town === id));
  const going = ready.get(id) ?? Promise.allSettled([fetchTown(car), groundReady()]).then(() => id === townNow() && draw());
  ready.set(id, going);
  return going;
}

/** Where the chosen car stands. */
export function parkingOf(car: string): { x: number; y: number; z: number } {
  const { x, z } = lotOf(car);
  return { x: x + PARKING.x, y: UP + LIFT + 0.06, z: z + PARKING.z };
}
const parkCars = (): void => park(town, here, () => town.visible && parkCars());

/** Swaps the map for the town and back. The picture begins at the plot of `car`. */
export function showTown(on: boolean, car = here): void {
  if (on) void townReady(car);
  if (town.visible !== on || world.visible === on || (on && shown !== townNow())) setMood(on ? theme().air : moodNow());
  town.visible = on;
  shown = townNow();
  if (on) town.add(paper); // the hall has borrowed it
  if (!on) sharpen([]); // a race needs the memory for itself
  else if (props && here) refine();
  world.visible = !on;
}

/** Another plot comes into sight. `inHand` is the number of a thing that is being moved. */
export function visit(car: string, inHand = -1, close = false): void {
  if (car === here && inHand === hidden && close === bare && drawn === plotsEdition()) return;
  [here, hidden, bare] = [car, inHand, close];
  draw();
  parkCars();
}
/** Something new has been built: it grows while paper flies. */
export function party(what: { step: Step['id'] | 'top' } | { placed: Placed }, loud = true): void {
  if (!props) return;
  const all = props;
  const lot = lotOf(here);
  draw();
  if ('step' in what) {
    parkCars();
    if (what.step.startsWith('fence')) return celebrate(null, lot.x + rightOf(landOf(here)) - 1, LIFT + 1, lot.z + PARKING.z);
    if (what.step.startsWith('land')) return celebrate(null, lot.x + (rightOf(landOf(here)) - SIZE.x / 2) / 2, LIFT + 1, lot.z + (frontOf(landOf(here)) + frontOf(landOf(here) - 1)) / 2);
    const parts = garage.children.filter((o) => (what.step === 'top' ? o.userData.name === topOf(here).id : o.userData.kind === what.step));
    garage.remove(...parts);
    fresh.position.copy(garage.position);
    fresh.add(...parts);
    return celebrate(fresh, garage.position.x, LIFT + 1, garage.position.z);
  }
  const at = placeOf(lot, what.placed);
  hidden = thingsOf(here).indexOf(what.placed);
  draw();
  hidden = -1;
  fresh.position.set(at.x, at.y, at.z);
  letItSnow(townNow() === 'winter');
  within(fresh, () => put(all, what.placed.id, [{ ...at, x: 0, y: 0, z: 0 }]));
  letItSnow(false);
  celebrate(fresh, at.x, LIFT + 1, at.z, loud);
}

/** Paper flies over a place of the town. */
export function celebrateAt(x: number, z: number): void {
  draw();
  celebrate(null, x, LIFT + 2, z);
}
/** Shows the thing in the hand, see `held`. */
export const holdUp = (placed: Placed | null, index = -1, good = true): void => showHeld(town, props, here, placed, index, good);

export function updateTown(dt: number): void {
  if (!town.visible) return;
  updateParty(dt);
  updateTraffic(dt);
  const { x, z } = lookingAt();
  updateFlakes(dt, x, z);
}
