import { sound } from '../audio/sounds';
import { scene } from '../core/renderer';
import { LIFT, plan } from '../town/layout';
import { islandOf } from '../town/roads';
import { TOWNS, moveTo, townNow } from '../town/which';
import type { WorldId } from '../career/worlds';
import { BUILDS, animalOf } from './builds';
import { celebrate } from '../town/party';
import { UP, isTown } from '../town/town';
import { glanceAt } from '../town/view';
import { SPECS } from '../vehicles/specs';
import { el } from '../ui/dom';
import { noteParade, paradeWaits } from './finds';
import type { TownId } from '../town/plans';
import { createFigure, fetchFigure, type Figure } from './figure';

// All golden animals of a world march through its town: down the street, around the corner and over the roundabout to the middle of the square, where they jump. Once by themselves, later whenever somebody asks for it.
const SPEED = 4.6; // m/s
const GAP = 2.5; // metres between two of them
const SIZE = 0.8;
const CHEERS = 4.5; // seconds in front of the podium
/** The middle of the square and the corners of the way there, in every town. */
const ROUTES: Readonly<Record<Exclude<WorldId, 'jungle'>, { square: { x: number; z: number }; way: readonly (readonly [number, number])[] }>> = {
  winter: { square: { x: -1, z: 1 }, way: [[31, -31], [31, -14], [31, -1], [28.5, 1.8], [15, 1.8], [6, 5]] },
  yard: { square: { x: -2, z: 1 }, way: [[31, -30], [29.4, -14], [28.2, -1], [25.6, 1.7], [12.5, 1.2], [4, 4.6]] },
};
const routeOf = (world: WorldId): (typeof ROUTES)['winter'] => (world === 'jungle' ? ROUTES.winter : ROUTES[world]);
let where: WorldId = 'winter';
let long: number[] = []; // metres of every piece of the way
const whole = (): number => long.reduce((sum, one) => sum + one, 0);

let marchers: Figure[] = [];
let time = 0;
let asked: WorldId | null = null;
let fetching = false;
let cheered = false;
export const isParade = (): boolean => marchers.length > 0;
export const askForParade = (world: WorldId): void => void (asked = world);

function whereAt(metres: number): { x: number; z: number; turn: number } {
  let left = Math.max(0, metres);
  const { way } = routeOf(where);
  for (const [i, piece] of long.entries()) {
    const [[ax, az], [bx, bz]] = [way[i], way[i + 1]] as [readonly [number, number], readonly [number, number]];
    if (left <= piece || i === long.length - 1) {
      const t = Math.min(1, left / piece);
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, turn: Math.atan2(-(bz - az), bx - ax) };
    }
    left -= piece;
  }
  return { x: 0, z: 0, turn: 0 };
}
/** In the end they stand in a half circle and look at the camera. */
function placeOf(i: number): { x: number; z: number; turn: number } {
  const side = i - (SPECS.length - 1) / 2;
  const { square: SQUARE } = routeOf(where);
  return { x: SQUARE.x + 4.4 + side * 1.35 - Math.abs(side) * 0.15, z: SQUARE.z + 4.4 - side * 1.35 - Math.abs(side) * 0.15, turn: -Math.PI / 4 };
}

function start(redraw: () => void): void {
  if (townNow() !== where) {
    moveTo(where as TownId); // where they come from
    redraw();
  }
  const { way } = routeOf(where);
  long = way.slice(1).map(([x, z], i) => Math.hypot(x - (way[i]?.[0] ?? 0), z - (way[i]?.[1] ?? 0)));
  marchers = SPECS.map(() => {
    const figure = createFigure(animalOf(where), SIZE, true); // eight of them
    figure.act('march');
    scene.add(figure.root);
    return figure;
  });
  [time, cheered] = [0, false];
  el('#overlay').classList.add('ceremony');
}
/** A tap is enough to go on with the game. */
export const skipParade = (): void => void (time = Infinity);
function endParade(): void {
  marchers.forEach((figure) => figure.dispose());
  marchers = [];
  el('#overlay').classList.remove('ceremony');
}

/** `free`: the town is seen and nothing lies over it. `onEnd` draws the town and brings the camera back. */
export function updateParade(dt: number, free: boolean, onEnd: () => void): void {
  if (!marchers.length) {
    const next = asked ?? TOWNS.find(paradeWaits);
    if (!free || !isTown() || fetching || !next) return;
    [where, fetching] = [next, true];
    void fetchFigure(animalOf(where)).then((ready) => {
      [fetching, asked] = [false, null];
      if (!ready) return;
      noteParade(where);
      if (isTown()) start(onEnd);
    });
    return;
  }
  if (!free || !isTown()) return endParade(); // the player has gone somewhere else
  if (time === Infinity) {
    endParade();
    return onEnd();
  }
  const beat = Math.floor(time * 2.6);
  time += dt;
  const LONG = whole();
  const { square: SQUARE } = routeOf(where);
  const arrives = LONG / SPEED;
  if (Math.floor(time * 2.6) !== beat && time < arrives) sound(beat % 4 === 3 ? 'squeak' : 'bounce');
  marchers.forEach((figure, i) => {
    const metres = time * SPEED - i * GAP;
    const way = whereAt(metres);
    const late = Math.min(1, Math.max(0, (metres - LONG + 3) / 3));
    const end = placeOf(i);
    const [x, z] = [way.x + (end.x - way.x) * late, way.z + (end.z - way.z) * late];
    figure.root.visible = metres > 0;
    figure.root.position.set(x, UP + (Math.hypot(x - SQUARE.x, z - SQUARE.z) < islandOf(plan()) ? LIFT : 0) + 0.02, z);
    const turn = late < 1 ? way.turn : end.turn;
    figure.root.rotation.y += Math.atan2(Math.sin(turn - figure.root.rotation.y), Math.cos(turn - figure.root.rotation.y)) * Math.min(1, dt * 9);
    figure.act(cheered ? (Math.floor(time * 1.4 + i) % 2 ? 'hop' : 'wave') : late < 1 ? (BUILDS[animalOf(where)].tyre ? 'slide' : 'march') : 'stand');
    figure.update(dt);
  });
  const lead = whereAt(Math.min(LONG, time * SPEED - GAP * 2.5));
  glanceAt(lead.x, lead.z);
  const last = (LONG + (SPECS.length - 1) * GAP + 1) / SPEED;
  if (time > last && !cheered) {
    cheered = true;
    celebrate(null, SQUARE.x + 4, LIFT + 1, SQUARE.z + 4);
    sound('caught');
    sound('win');
  }
  if (time > last + CHEERS) {
    endParade();
    onEnd();
  }
}
