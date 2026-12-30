import { sound } from '../audio/sounds';
import { scene } from '../core/renderer';
import { LIFT, plan } from '../town/layout';
import { islandOf } from '../town/roads';
import { moveTo } from '../town/which';
import { celebrate } from '../town/party';
import { UP, isTown } from '../town/town';
import { glanceAt } from '../town/view';
import { SPECS } from '../vehicles/specs';
import { el } from '../ui/dom';
import { noteParade, paradeWaits } from './finds';
import { createFigure, fetchFigure, type Figure } from './figure';

// All golden penguins of a world march through the town: down the street, around the corner and over the roundabout to the middle of the square, where they jump. Once by themselves, later whenever somebody asks for it.
const SPEED = 4.6; // m/s
const GAP = 2.5; // metres between two of them
const SIZE = 0.8;
const CHEERS = 4.5; // seconds in front of the podium
/** Corners of the way. */
const SQUARE = { x: -1, z: 1 } as const; // of the winter town
const WAY = [[31, -31], [31, -14], [31, -1], [28.5, 1.8], [15, 1.8], [SQUARE.x + 7, SQUARE.z + 4]] as const;
const LENGTHS = WAY.slice(1).map(([x, z], i) => Math.hypot(x - (WAY[i]?.[0] ?? 0), z - (WAY[i]?.[1] ?? 0)));
const LONG = LENGTHS.reduce((sum, long) => sum + long, 0);

let marchers: Figure[] = [];
let time = 0;
let asked = false;
let fetching = false;
let cheered = false;
export const isParade = (): boolean => marchers.length > 0;
export const askForParade = (): void => void (asked = true);

function whereAt(metres: number): { x: number; z: number; turn: number } {
  let left = Math.max(0, metres);
  for (const [i, long] of LENGTHS.entries()) {
    const [[ax, az], [bx, bz]] = [WAY[i], WAY[i + 1]] as [readonly [number, number], readonly [number, number]];
    if (left <= long || i === LENGTHS.length - 1) {
      const t = Math.min(1, left / long);
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, turn: Math.atan2(-(bz - az), bx - ax) };
    }
    left -= long;
  }
  return { x: 0, z: 0, turn: 0 };
}
/** In the end they stand in a half circle and look at the camera. */
function placeOf(i: number): { x: number; z: number; turn: number } {
  const side = i - (SPECS.length - 1) / 2;
  return { x: SQUARE.x + 4.4 + side * 1.35 - Math.abs(side) * 0.15, z: SQUARE.z + 4.4 - side * 1.35 - Math.abs(side) * 0.15, turn: -Math.PI / 4 };
}

function start(): void {
  moveTo('winter'); // where they come from
  marchers = SPECS.map(() => {
    const figure = createFigure(SIZE, true); // eight of them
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

/** `free`: the town is seen and nothing lies over it. `onEnd` brings the camera back. */
export function updateParade(dt: number, free: boolean, onEnd: () => void): void {
  if (!marchers.length) {
    if (!free || !isTown() || fetching || (!asked && !paradeWaits('winter'))) return;
    fetching = true;
    void fetchFigure().then((ready) => {
      fetching = asked = false;
      if (!ready) return;
      noteParade('winter');
      if (isTown()) start();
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
    figure.act(cheered ? (Math.floor(time * 1.4 + i) % 2 ? 'hop' : 'wave') : late < 1 ? 'march' : 'stand');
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
