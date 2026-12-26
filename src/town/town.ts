import * as THREE from 'three';
import { scene, setMood, type Mood } from '../core/renderer';
import { WORLDS, worldDone, type World } from '../career/worlds';
import { moodNow } from '../maps/circuit';
import { groundReady } from '../maps/ground';
import { loadProps, put, setOf, spot, type Place, type PropName, type Props } from '../maps/kit';
import { empty, within, world } from '../maps/world';
import { hand, holdUp as showHeld } from './held';
import { FURNITURE, LIFT, SQUARE, besides, lotOf, lots, type Lot } from './layout';
import { park } from './parked';
import { celebrate, endParty, paper, updateParty } from './party';
import { GARAGE, PARKING, frontOf, liftOf, readyPieces, stretchOf, type Placed } from './places';
import { STAGES, groundOf, hasEverything, landOf, plotsEdition, stageOf, thingsOf, topStands, waiting, type Step } from './plots';
import { buildStreets, layDrives, markPlace } from './streets';
import { ownThings, thingOf, type ThingId } from './things';
import { topOf, topSpot } from './tops';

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
town.add(streets, stuff, fresh, garage, hand, paper);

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
  ({ ...spot(x + placed.x, LIFT + 0.02 + liftOf(placed, stageOf(car)), z + placed.z, thingOf(placed.id)?.size ?? 1, placed.turn * 90), wide: stretchOf(placed) });

const KINDS = STAGES.map(({ id }) => id);
const partOf = (car: string, kind: string): PropName => `${car.toLowerCase()}_${kind}` as PropName;
/** The parts of a garage that have been built, seen from its middle. */
function partsOf(car: string): { name: PropName; kind: string; place: Place }[] {
  const parts = KINDS.slice(0, stageOf(car)).map((kind) => ({ name: partOf(car, kind), kind: kind as string, place: spot(0, 0, 0, 1) }));
  if (!topStands(car)) return parts;
  const { x, y, z } = topSpot(car);
  return [...parts, { name: topOf(car).id, kind: 'roof', place: spot(x - GARAGE.x, y, z - GARAGE.z, 1) }];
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
  const furnish = (list: ReadonlyMap<PropName, readonly Place[]>): void => list.forEach((places, name) => places.forEach((place) => note(Math.hypot(place.x - middle.x, place.z - middle.z) < CLOSE ? near : far, name, place)));
  furnish(FURNITURE);
  for (const lot of lots()) {
    const { car, x, z } = lot;
    furnish(besides(lot));
    const list = car === here ? near : far;
    if (stageOf(car)) for (const piece of readyPieces(groundOf(car))) note(list, WHITE.has(car) ? 'whitefence' : 'woodfence', spot(x + piece.x, LIFT, z + piece.z, 1, piece.turn * 90));
    if (car !== here) for (const { name, place } of partsOf(car)) note(list, name, { ...place, x: place.x + x + GARAGE.x, y: place.y + LIFT + 0.05, z: place.z + z + GARAGE.z });
    const away = (placed: Placed, i: number): boolean => car === here && (i === hidden || (bare && (placed.z > PARKING.z + 1.4 || placed.on === 'drive')));
    thingsOf(car).forEach((placed, i) => !away(placed, i) && note(list, placed.id, placeOf(lot, placed)));
  }
  // The cups that have been won share the podium.
  const cups: PropName[] = WORLDS.filter(worldDone).map(({ id }) => `cup_${id}` as const);
  if (hasEverything()) cups.push('cup_town');
  cups.forEach((cup, i) => note(near, cup, spot(SQUARE.x + (i - (cups.length - 1) / 2) * 1.3, LIFT + 1.24, SQUARE.z - (i - (cups.length - 1) / 2) * 1.3, cups.length > 2 ? 0.8 : 1, -45)));
  within(stuff, () => {
    layDrives();
    for (const { car, x, z } of lots()) if (!stageOf(car)) markPlace(x + GARAGE.x, z + GARAGE.z, 6.6, 5.8, LIFT + 0.04);
    for (const [name, places] of near) if (all.has(name)) put(all, name, places);
    for (const [name, places] of far) if (all.has(name)) put(all, name, places, true);
  });
  drawGarage(all);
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
  const sets = [...new Set([...ids, 'tank_walls', 'drifter_walls', 'cottage', 'tree'].map((id) => setOf(id as PropName)))];
  await Promise.allSettled(sets.map((set) => loadProps([set]))); // a file that does not come leaves a gap, not an empty town
  props = await loadProps([]);
}
const placedNow = (): PropName[] => lots().flatMap(({ car }) => [...thingsOf(car).map(({ id }) => id), ...(topStands(car) ? [topOf(car).id] : [])]);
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
export function party(what: { step: Step['id'] } | { placed: Placed }, loud = true): void {
  if (!props) return;
  const all = props;
  const lot = lotOf(here);
  draw();
  if ('step' in what) {
    parkCars();
    if (what.step.startsWith('land')) return celebrate(null, lot.x, LIFT + 1, lot.z + (frontOf(landOf(here)) + frontOf(landOf(here) - 1)) / 2);
    const parts = garage.children.filter((o) => o.userData.kind === what.step);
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
