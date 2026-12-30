import * as THREE from 'three';
import type { World } from '../career/worlds';
import { damp } from '../core/math';
import { animalOf } from '../secret/builds';
import { createFigure, figureReady, type Figure } from '../secret/figure';
import { isCaught } from '../secret/finds';
import { goldenPrints } from '../secret/prints';
import { RIDER, seatOf } from '../secret/seats';
import { PLINTH, PRINT } from './places';

// What the hall tells about the golden animals: whoever has been caught sits on the statue of his car, on the plinths of the others lies a golden footprint.
const CLOTHED = 2.32; // height of the cloth over a statue
const SIZE = 0.62; // of a print

export interface Token { root: THREE.Object3D; figure: Figure | null; key: string; goal: THREE.Vector3 }

/** Nothing before the first one of this world is caught: he is a secret. */
export function tokenOf(car: string, world: World, clothed: boolean, before: Token | null): Token | null {
  const animal = animalOf(world.id);
  if (!figureReady(animal)) return null;
  const caught = isCaught(car, world.id);
  const key = `${animal}|${caught}|${caught && clothed}`;
  if (before?.key === key) return before;
  const goal = new THREE.Vector3();
  if (!caught) {
    if (before) dropToken(before);
    const root = goldenPrints(animal, 1);
    root.position.set(...PRINT);
    root.rotation.y = -Math.PI / 2; // toes to the player
    root.scale.setScalar(SIZE);
    return { root, figure: null, key, goal: root.position.clone() };
  }
  const [x, y, z] = seatOf(car);
  if (clothed) goal.set(0, PLINTH + CLOTHED, 0);
  else goal.set(x, PLINTH + y, z);
  const same = before?.key.startsWith(animal) ? before : null;
  if (before && !same) dropToken(before);
  const figure = same?.figure ?? createFigure(animal, RIDER);
  figure.root.scale.setScalar(RIDER);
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
