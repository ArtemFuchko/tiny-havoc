import * as THREE from 'three';
import { touchMode } from '../core/input';
import { scene, setMood, type Mood } from '../core/renderer';
import { WORLDS, worldDone, type World } from '../career/worlds';
import { moodNow } from '../maps/circuit';
import { groundReady } from '../maps/ground';
import { loadProps, put, setOf, sharpen, spot, type Place, type PropName, type Props } from '../maps/kit';
import { empty, within, world } from '../maps/world';
import { hand, holdUp as showHeld } from './held';
import { lawnsGroup, layLawns, putAll, rowsOf, shoreOf } from './lawn';
import { LIFT, SQUARE, besides, bridges, furnitureOf, lotOf, lots, type Lot } from './layout';
import { park } from './parked';
import { celebrate, endParty, paper, updateParty } from './party';
import { GARAGE, PARKING, SIZE, frontOf, gateOf, liftOf, piecesOf, rectOf, rightOf, type Placed } from './places';
import { STAGES, fenceLevel, hasEverything, drawingOf, landOf, linksOf, plotsEdition, soilOf, stageOf, thingsOf, topStands, waiting, type Step } from './plots';
import { layShades, shades } from './shade';
import { buildStreets, markPlace } from './streets';
import { strokeMesh } from './stroke';
import { ownThings, thingOf, type ThingId } from './things';
import { topOf, topSpot } from './tops';
import type { Box } from './zones';

// The town of the player: it stands high above the maps and takes their place in the menu.
export const UP = 600;
export const FLOOR = UP + LIFT + 0.02; // of the plots
const AIR: Mood = { haze: '#bfe2f2', near: 260, far: 620, sky: '#eef6ff', ground: '#a9b56c', ambient: 1.75, sun: '#ffedc8', power: 3 };
const CLOSE = touchMode ? 20 : 30; // metres around the plot in sight where everything is drawn with all its details
const REMOTE = touchMode ? 85 : 190; // metres from which nothing throws a shadow any more
const PARTS = 8; // slices of the land far away, those behind the camera are not drawn
const ADMIRE = 2600; // milliseconds a new roof stays on while the player builds
const WHITE = new Set(['Cute', 'Drifter', 'Speedster']); // cars with white fences

const town = new THREE.Group();
town.position.y = UP;
town.visible = false;
scene.add(town);
const [streets, stuff, fresh, garage] = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()];
town.add(streets, lawnsGroup, strokeMesh, stuff, fresh, garage, shades, hand, paper);

let props: Props | null = null;
let here = ''; // the car whose plot is in sight
let hidden = -1; // number of the thing that is in the hand
let open = false; // the roof is off, so one can look inside
let bare = false; // what stands in front of the car is hidden, because the camera comes close
let ready: Promise<unknown> | null = null;
let drawn = -1; // edition of the plots that stands there
const asked = new Set<PropName>(); // models that have been sent for

export const isTown = (): boolean => town.visible;

type List = Map<PropName, Place[]>;
const note = (list: List, name: PropName, place: Place): void => void list.set(name, [...(list.get(name) ?? []), place]);
const placeOf = ({ car, x, z }: Lot, placed: Placed): Place =>
  spot(x + placed.x, LIFT + 0.02 + liftOf(placed, stageOf(car)), z + placed.z, thingOf(placed.id)?.size ?? 1, placed.turn * 90);

const KINDS = STAGES.map(({ id }) => id);
const partOf = (car: string, kind: string): PropName => `${car.toLowerCase()}_${kind}` as PropName;
/** The parts of a garage that have been built, seen from its middle. */
function partsOf(car: string): { name: PropName; kind: string; place: Place }[] {
  const parts = KINDS.slice(0, stageOf(car)).map((kind) => ({ name: partOf(car, kind), kind: kind as string, place: spot(0, 0, 0, 1) }));
  if (!topStands(car)) return parts;
  const { x, y, z } = topSpot(car);
  return [...parts, { name: topOf(car).id, kind: 'roof', place: spot(x - GARAGE.x, y, z - GARAGE.z, 1) }];
}

/** The fence of a plot, as good as it has become: a simple one, the one of the car, the same with a gate and something on its posts. */
function fenceOf({ car, x, z }: Lot): { name: PropName; place: Place }[] {
  const level = fenceLevel(car);
  const own = (kind: 'f' | 'h' | 'g'): PropName => `${kind}_${car.toLowerCase()}` as PropName;
  const names: PropName[] = !stageOf(car) ? [] : level > 1 ? [own('f'), own('h')] : [level ? own('f') : WHITE.has(car) ? 'whitefence' : 'woodfence'];
  const pieces = names.flatMap((name) => piecesOf(landOf(car)).map((piece) => ({ name, place: spot(x + piece.x, LIFT, z + piece.z, 1, piece.turn * 90) })));
  return level > 1 ? [...pieces, { name: own('g'), place: spot(x + gateOf(landOf(car)).x, LIFT, z + PARKING.z, 1) }] : pieces;
}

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
  const remote: List[] = Array.from({ length: PARTS }, () => new Map());
  const furnish = (list: ReadonlyMap<PropName, readonly Place[]>): void => list.forEach((places, name) => places.forEach((place) => {
    const [dx, dz] = [place.x - middle.x - 6, place.z - middle.z - 6]; // the picture shows what lies in front of the garage
    const away = Math.hypot(dx, dz);
    note(away < CLOSE ? near : away < REMOTE ? far : (remote[Math.floor((Math.atan2(dz, dx) / (2 * Math.PI) + 0.5) * PARTS) % PARTS] as List), name, place);
  }));
  furnish(furnitureOf());
  bridges.forEach(({ x, z, turn }) => note(near, 'k_span', spot(x, 0, z, 1, turn)));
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
  // The cups that have been won share the podium.
  const cups: PropName[] = WORLDS.filter(worldDone).map(({ id }) => `cup_${id}` as const);
  if (hasEverything()) cups.push('cup_town');
  cups.forEach((cup, i) => note(near, cup, spot(SQUARE.x + (i - (cups.length - 1) / 2) * 1.3, LIFT + 1.24, SQUARE.z - (i - (cups.length - 1) / 2) * 1.3, cups.length > 2 ? 0.8 : 1, -45)));
  within(stuff, () => {
    for (const { car, x, z } of lots()) if (!stageOf(car)) markPlace(x + GARAGE.x, z + GARAGE.z, 6.6, 5.8, LIFT + 0.04);
    putAll(all, near);
    putAll(all, far, true);
    remote.forEach((list) => putAll(all, list, true, false));
  });
  drawGarage(all);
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
  const on = (box: Box, y = 0): { box: Box; y: number } => ({ box: [lot.x + box[0], lot.x + box[1], lot.z + box[2], lot.z + box[3]], y: LIFT + 0.045 + y });
  const garageBox: Box = [GARAGE.x - 3.6, GARAGE.x + 3.8, GARAGE.z - 3.2, GARAGE.z + 3.5];
  layShades([
    ...(stageOf(here) ? [on(garageBox), ...piecesOf(landOf(here)).map(({ x, z, turn }) => on(turn ? [x - 1, x + 1, z - 0.12, z + 0.12] : [x - 0.12, x + 0.12, z - 1, z + 1]))] : []),
    ...things.filter((placed) => hasShade(placed.id) && !(bare && placed.on === 'drive')).map((placed) => on(rectOf(placed), liftOf(placed, stageOf(here)))),
  ]);
}

/** The garage in sight has a group of its own: its roof can go away, and what stands on it too. */
function drawGarage(all: Props): void {
  const { x, z } = lotOf(here);
  garage.position.set(x + GARAGE.x, LIFT + 0.05, z + GARAGE.z);
  within(garage, () => partsOf(here).filter(({ name }) => all.has(name)).forEach(({ name, kind, place }) => put(all, name, [place]).forEach((mesh) => Object.assign(mesh.userData, { kind, name }))));
  showRoof();
}
const showRoof = (): void => garage.children.forEach((o) => (o.visible = !(open && o.userData.kind === 'roof')));

/** Everything the plots need; the things of a shelf are fetched when it opens. */
async function fetchThings(ids: readonly PropName[]): Promise<void> {
  const sets = [...new Set([...ids, 'cottage', 'bakery', 'tree', 'k_span'].map((id) => setOf(id as PropName)))];
  await Promise.allSettled(sets.map((set) => loadProps([set]))); // a file that does not come leaves a gap, not an empty town
  props = await loadProps([]);
}
/** Models of everything that stands on the plots now. Garages that have not been built are not fetched. */
const placedNow = (): PropName[] => lots().flatMap((lot) => [...thingsOf(lot.car).map(({ id }) => id), ...partsOf(lot.car).map(({ name }) => name), ...fenceOf(lot).map(({ name }) => name), ...rowsOf(lot.car, linksOf(lot.car), []).keys()]);
/** The garage and the own things of a car and what waits for a place, before the shelf with them opens. */
export const fetchShelf = (car: string, more: readonly ThingId[] = []): Promise<void> => fetchThings([...ownThings(car), ...waiting(car)].map(({ id }) => id).concat(partOf(car, 'walls'), more));

/** Resolves when the town can be seen. */
export function townReady(): Promise<unknown> {
  if (!ready) {
    within(streets, buildStreets);
    ready = Promise.allSettled([fetchThings([...placedNow(), ...(worldDone(WORLDS[1] as World) ? ['cup_yard' as const] : [])]), groundReady()]).then(draw);
  }
  return ready;
}

/** Where the chosen car stands. */
export function parkingOf(car: string): { x: number; y: number; z: number } {
  const { x, z } = lotOf(car);
  return { x: x + PARKING.x, y: UP + LIFT + 0.06, z: z + PARKING.z };
}
const parkCars = (): void => park(town, here, () => town.visible && parkCars());

/** Swaps the map for the town and back. */
export function showTown(on: boolean): void {
  if (on) void townReady();
  if (town.visible !== on || world.visible === on) setMood(on ? AIR : moodNow());
  town.visible = on;
  if (on) town.add(paper); // the hall has borrowed it
  if (!on) sharpen([]); // a race needs the memory for itself
  else if (props && here) refine();
  world.visible = !on;
}

/** Another plot comes into sight, or its roof goes off. `inHand` is the number of a thing that is being moved. */
export function visit(car: string, look = false, inHand = -1, close = false): void {
  open = look;
  if (car === here && inHand === hidden && close === bare && drawn === plotsEdition()) return showRoof();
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
    if (what.step === 'top') open = false; // it comes onto a roof that is there
    const parts = garage.children.filter((o) => (what.step === 'top' ? o.userData.name === topOf(here).id : o.userData.kind === what.step));
    garage.remove(...parts);
    fresh.position.copy(garage.position);
    fresh.add(...parts);
    parts.forEach((o) => (o.visible = true));
    const car = here;
    if (what.step === 'roof') setTimeout(() => car === here && open && draw(), ADMIRE); // then it goes off again
    return celebrate(fresh, garage.position.x, LIFT + 1, garage.position.z);
  }
  const at = placeOf(lot, what.placed);
  hidden = thingsOf(here).indexOf(what.placed);
  draw();
  hidden = -1;
  fresh.position.set(at.x, at.y, at.z);
  within(fresh, () => put(all, what.placed.id, [{ ...at, x: 0, y: 0, z: 0 }]));
  celebrate(fresh, at.x, LIFT + 1, at.z, loud);
}

/** Shows the thing in the hand, see `held`. */
export const holdUp = (placed: Placed | null, index = -1, good = true): void => showHeld(town, props, here, placed, index, good);

export function updateTown(dt: number): void {
  if (!town.visible) return;
  updateParty(dt);
}
