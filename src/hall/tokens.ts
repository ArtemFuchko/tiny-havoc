import * as THREE from 'three';
import type { World } from '../career/worlds';
import { damp } from '../core/math';
import { animalOf } from '../secret/builds';
import { createFigure, figureReady, type Figure } from '../secret/figure';
import { isCaught } from '../secret/finds';
import { goldenPrints } from '../secret/prints';
import { RIDER, seatOf } from '../secret/seats';
import { PLINTH } from './places';

// What the hall tells about the golden penguins: whoever has been caught sits on the statue of his car, in front of the others lies a footprint.
export const LOW = 0.42; // share of its height a plinth has without a statue
const CLOTHED = 2.32; // height of the cloth over a statue
const ALONE = 0.78; // his size on a plinth of his own
const PRINT = { size: 2.3, away: 3.5 }; // metres in front of the plinth, towards the player

export type Place = 'statue' | 'cloth' | 'low';
export interface Token { root: THREE.Object3D; figure: Figure | null; key: string; goal: THREE.Vector3 }

/** `turn` of the stand in degrees: the print lies where the player sees it. */
export function tokenOf(car: string, world: World, place: Place, turn: number, before: Token | null): Token | null {
  const animal = animalOf(world.id);
  if (!figureReady(animal)) return null;
  const caught = isCaught(car, world.id);
  const key = `${animal}|${caught}|${caught ? place : turn}`;
  if (before?.key === key) return before;
  const goal = new THREE.Vector3();
  if (!caught) {
    if (before) dropToken(before);
    const root = goldenPrints(animal, 1);
    const a = (turn * Math.PI) / 180;
    // The front of the room is +x of the room, the print has to be turned back into the stand.
    root.position.set(Math.cos(a) * PRINT.away, 0.55, Math.sin(a) * PRINT.away);
    root.rotation.set(0, Math.PI - a, 0.8, 'YXZ'); // leans against the plinth, toes up
    root.scale.setScalar(PRINT.size);
    return { root, figure: null, key, goal: root.position.clone() };
  }
  const [x, y, z] = seatOf(car);
  if (place === 'statue') goal.set(x, PLINTH + y, z);
  else goal.set(0, PLINTH + (place === 'cloth' ? CLOTHED : 0) - (place === 'low' ? PLINTH * (1 - LOW) : 0), 0);
  const same = before?.key.startsWith(animal) ? before : null;
  if (before && !same) dropToken(before);
  const figure = same?.figure ?? createFigure(animal, RIDER);
  figure.root.scale.setScalar(place === 'low' ? ALONE : RIDER);
  figure.act('sit');
  if (!same) figure.root.position.copy(goal);
  return { root: figure.root, figure, key, goal };
}

/** `jumps`: the cloth under him is being pulled away. */
export function updateToken({ root, figure, goal }: Token, dt: number, jumps: boolean): void {
  if (!figure) return;
  figure.act(jumps ? 'hop' : 'sit');
  root.position.lerp(goal, damp(5, dt));
  figure.update(dt);
}

export function dropToken({ root, figure }: Token): void {
  figure?.dispose();
  root.removeFromParent();
}
