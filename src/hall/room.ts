import * as THREE from 'three';
import { STEPS, lampsBefore, seenStep, stepOf, wayOn } from '../career/hall';
import type { World } from '../career/worlds';
import { sound } from '../audio/sounds';
import { touchMode } from '../core/input';
import { lightStage, renderer, scene, setMood, view } from '../core/renderer';
import { loadProps, put, sharpen, spot, type Props } from '../maps/kit';
import { empty, within, world as map } from '../maps/world';
import { animalOf } from '../secret/builds';
import { allCaught, anyCaught } from '../secret/finds';
import { fetchFigure } from '../secret/figure';
import { createStars, type Stars } from '../secret/stars';
import { paper } from '../town/party';
import type { Cast } from '../vehicles/metals';
import { giantOf, type Giant } from './giants';
import { createGlow, type Glow } from './glow';
import { LOOKS } from './looks';
import { mirrorOf } from './mirror';
import { CARS, DRUM, GIANT, PLINTH, spotOf } from './places';
import { buildScenery } from './scenery';
import { buildStands, clothOf, dropStands, type Stands } from './stands';
import { forgetStatues, showFull, statueOf } from './statues';
import { dropToken, tokenOf, updateToken, type Token } from './tokens';
import { endUnveiling, isUnveiling, joy, unveil, updateUnveiling } from './unveil';
import { lookAtStand, moveView, placeUnder, type Area } from './view';

// The hall of triumph stands high above the town and is only there while its tab is open: one for every world, with all eight cars in it.
const UP = 1200;
const SUN = new THREE.Vector3(38, 62, 40);
const GLAD = 1.6; // seconds the giant is glad when somebody taps on him

const hall = new THREE.Group();
hall.position.y = UP;
hall.visible = false;
scene.add(hall);
const surroundings = new THREE.Group();
hall.add(surroundings);

/** What stands on the plinth of a car. */
interface Stand { group: THREE.Group; statue: THREE.Group; cloth: THREE.Group | null; cast: Cast | null; token: Token | null; squat: number }
const stands = new Map<string, Stand>();
let props: Props | null = null;
let room: World | null = null;
let chosen = '';
let close = false;
let area: () => Area = () => ({ left: 0, top: 0, right: view.width, bottom: view.height });
let [stage, giant, float, glow, stars]: [Stands | null, Giant | null, ((time: number) => void) | null, Glow | null, Stars | null] = [null, null, null, null, null];
let [time, tapped, seenWide, seenHigh, frame] = [0, -9, 0, 0, 0];
const SHADOWS = 3; // a phone draws them in every third picture, almost nothing moves here

export const isHall = (): boolean => hall.visible;
export const isCovered = (car: string): boolean => !!room && seenStep(car, room) < stepOf(car, room);

function standOf(car: string): Stand {
  const known = stands.get(car);
  if (known) return known;
  const { x, y, z, turn } = spotOf(car);
  const stand: Stand = { group: new THREE.Group(), statue: new THREE.Group(), cloth: null, cast: null, token: null, squat: 0 };
  stand.group.position.set(x, y, z);
  stand.group.rotation.y = (turn * Math.PI) / 180;
  stand.statue.position.y = PLINTH;
  stand.group.add(stand.statue);
  hall.add(stand.group);
  stands.set(car, stand);
  return stand;
}

/** Puts on every plinth what the car has won: a statue, a cloth over a new one, or its figure. */
function draw(): void {
  if (!room || !props) return;
  const world = room;
  const [look, golden] = [LOOKS[world.id], anyCaught(world.id)];
  for (const car of CARS) {
    const stand = standOf(car);
    const covered = isCovered(car) && !(isUnveiling() && car === chosen);
    const step = covered ? seenStep(car, world) : stepOf(car, world);
    const cast = STEPS[step - 1]?.metal ?? look.raw;
    if (cast !== stand.cast) {
      stand.statue.clear();
      const statue = statueOf(car, cast, mirrorOf(look.mirror), () => hall.visible && draw());
      if (statue) stand.statue.add(statue);
      stand.cast = statue ? cast : null;
    }
    if (covered && !stand.cloth) stand.group.add((stand.cloth = clothOf(props, car)));
    stand.statue.visible = !covered && !(isUnveiling() && car === chosen);
    if (!golden) continue;
    const token = tokenOf(car, world, covered, stand.token);
    if (token && token !== stand.token) stand.group.add(token.root);
    stand.token = token;
  }
  detail();
}
/** A phone draws the full shape only of the car that is close. */
const detail = (): void => showFull((car) => !touchMode || (close && car === chosen));

function clear(): void {
  endUnveiling();
  for (const { group, statue, cloth, token } of stands.values()) {
    if (token) dropToken(token);
    if (cloth) empty(cloth);
    statue.clear();
    group.removeFromParent();
  }
  stands.clear();
  if (stage) dropStands(stage);
  empty(surroundings);
  forgetStatues();
  [stage, giant, float] = [null, null, null];
}

/** Opens the hall of a world or goes to another car in it. `near` looks at the chosen car, otherwise at all of them; `room` is the free part of the screen. */
export async function showHall(world: World, car: string, near: boolean, free: () => Area): Promise<void> {
  const [entered, moved] = [!hall.visible, world !== room];
  if (moved || car !== chosen) endUnveiling();
  if (moved) clear();
  [room, chosen, close, area] = [world, car, near, free];
  const look = LOOKS[world.id];
  map.visible = false;
  hall.visible = true;
  hall.add(paper);
  setMood(look.air);
  lightStage({ at: new THREE.Vector3(-1, UP, 0), from: SUN, side: 19 });
  lookAtStand(near ? car : null, area(), entered || moved ? 'enter' : 'ride');
  props = await loadProps(['hallprops', 'halls', ...look.sets]);
  if (anyCaught(world.id)) await fetchFigure(animalOf(world.id));
  if (!hall.visible || room !== world) return;
  sharpen(['hall_cloth', look.plinth, animalOf(world.id)]);
  if (!stage) build(props, world);
  draw();
}

function build(props: Props, world: World): void {
  if (!glow) hall.add((glow = createGlow()).root);
  if (!stars) hall.add((stars = createStars()).root);
  within(surroundings, () => {
    float = buildScenery(world.id, props);
    if (allCaught(world.id)) put(props, 'hall_drum', [spot(DRUM.x, DRUM.y, DRUM.z, 1, DRUM.turn)]);
  });
  giant = giantOf(world.id, props);
  giant.root.position.set(GIANT.x, GIANT.y, GIANT.z);
  giant.root.rotation.y = (GIANT.turn * Math.PI) / 180;
  surroundings.add(giant.root);
  stage = buildStands(props, world);
  hall.add(stage.root);
  // The lamps start with what the player knows and then show what is new.
  for (const car of CARS) {
    stage.lamps.set(car, lampsBefore(car, world), false);
    stage.lamps.set(car, wayOn(car, world), true);
  }
}

export function closeHall(): void {
  if (!hall.visible) return;
  hall.visible = false;
  clear();
  sharpen([]);
  lightStage();
  renderer.shadowMap.autoUpdate = true;
  room = null;
}

/** Pulls the cloth off the chosen car, `aside` is where the finger went. `onDone` is called when its statue stands there for everybody to see. */
export function uncover(aside: number, onDone: () => void): boolean {
  const stand = stands.get(chosen);
  if (!stand?.cloth || !stand.cast || isUnveiling()) return false;
  const { cloth, statue, group } = stand;
  const at = group.position.clone().setY(group.position.y + PLINTH);
  unveil({ cloth, statue, aside, turn: group.rotation.y, at }, () => {
    empty(cloth);
    cloth.removeFromParent();
    stand.cloth = null;
    onDone();
    if (!stage || !props || !room) return;
    dropStands(stage); // its flag goes up, and the lamps begin the way to the next statue
    hall.add((stage = buildStands(props, room)).root);
  });
  draw();
  return true;
}

/** Somebody has tapped on a car, or on the giant: it ducks, and sounds like what it is made of. */
export function poke(who: string): void {
  if (who === 'giant') {
    tapped = time;
    return sound(room?.id === 'winter' ? 'snowman' : room?.id === 'yard' ? 'rumble' : 'yawn');
  }
  const stand = stands.get(who);
  if (!stand) return;
  stand.squat = 1;
  sound(stand.cloth ? 'swap' : stand.cast === 'wood' ? 'coconut' : stand.cast === LOOKS[room?.id ?? 'winter'].raw ? 'snowman' : 'block');
}
export const underFinger = (x: number, y: number): string | null => placeUnder(x, y, UP);

export function updateHall(dt: number): void {
  if (!hall.visible) return;
  time += dt;
  if (view.width !== seenWide || view.height !== seenHigh) {
    if (seenWide) lookAtStand(close ? chosen : null, area(), 'jump');
    [seenWide, seenHigh] = [view.width, view.height];
  }
  for (const [car, stand] of stands) {
    if (stand.token) updateToken(stand.token, dt, isUnveiling() && car === chosen);
    // Whatever stands under a cloth wants to get out.
    if (stand.cloth && !isUnveiling()) {
      const stir = Math.max(0, Math.sin(time * 2.1 + stand.group.position.z)) ** 6;
      stand.cloth.rotation.set(Math.sin(time * 23) * 0.035 * stir, 0, Math.sin(time * 17) * 0.02 * stir);
      stand.cloth.scale.setY(1 + stir * 0.07);
    }
    if (!stand.squat) continue;
    stand.squat = Math.max(0, stand.squat - dt * 2.4);
    const press = Math.sin(stand.squat * Math.PI * 3) * stand.squat * 0.12;
    stand.statue.scale.set(1 + press * 0.5, 1 - press, 1 + press * 0.5);
  }
  updateUnveiling(dt);
  const tap = (time - tapped) / GLAD;
  giant?.act(time, Math.max(joy(), tap < 1 ? Math.sin(tap * Math.PI) : 0));
  float?.(time);
  stage?.wave(time, close ? chosen : null);
  stage?.lamps.update(dt, () => sound('beep'));
  const castOf = (car: string): string => (stands.get(car)?.statue.visible ? stands.get(car)?.cast ?? '' : '');
  glow?.update(dt, chosen, castOf);
  stars?.update(dt, [...stands.values()].filter(({ cast, statue }) => cast === 'gold' && statue.visible).map(({ group }) => group.position.clone().setY(group.position.y + PLINTH + 0.4)));
  moveView(dt, UP);
  renderer.shadowMap.autoUpdate = !touchMode || isUnveiling();
  if (frame++ % SHADOWS === 0) renderer.shadowMap.needsUpdate = true;
}
