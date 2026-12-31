import type * as THREE from 'three';
import { loadPicture, loadShape } from '../core/models';
import { LATER, NOW, SOON, hurry, inTurn } from '../core/queue';
import { findRoof } from './roof';
import { SPECS, type CarSpec } from './specs';

// Finished car models. They are made by the scripts in `art/`, see `art/README.md`.
type Vec = readonly [number, number, number];
/** Seat of a left wheel; the right one is its mirror image. */
export interface Hub { kind: string; at: Vec; r: number; steer: boolean; camber: number }
/** Named spot on the body: exhaust pipes, tyre smoke, light under the car. */
export interface Mark { at: Vec; dir: Vec; size: number }
export interface CarKit {
  nodes: Map<string, THREE.Object3D>; // body, wheels, moving parts, sticker patches; `_far` are the light versions
  hubs: readonly Hub[];
  marks: Readonly<Record<string, Mark>>;
  pivots: Readonly<Record<string, Vec>>;
  color: THREE.Texture;
  data: THREE.Texture; // red: may be repainted, green: roughness, blue: metal
}

const kits = new Map<string, CarKit>();
const pending = new Map<string, Promise<CarKit>>();

async function load(id: string): Promise<CarKit> {
  const [{ nodes, notes }, color, data] = await Promise.all([loadShape(`cars/${id}`), loadPicture(`cars/${id}_color`, true), loadPicture(`cars/${id}_data`, false)]);
  const kit = { nodes, ...(notes as unknown as Pick<CarKit, 'hubs' | 'marks' | 'pivots'>), color, data };
  findRoof(id, nodes);
  kits.set(id, kit);
  return kit;
}

const idOf = (spec: CarSpec): string => spec.name.toLowerCase();

/** `turn`: how soon somebody looks at it. */
export function loadCar(spec: CarSpec, turn = NOW): Promise<CarKit> {
  const id = idOf(spec);
  const known = pending.get(id) ?? inTurn(turn, () => load(id));
  pending.set(id, known);
  known.catch(() => pending.delete(id)); // whoever asks again may have a better network
  if (turn === NOW && !kits.has(id)) hurry(LATER, `cars/${id}`);
  return known;
}

/** Everybody who starts in a race. */
export const loadAllCars = (): Promise<unknown> => Promise.all(SPECS.map((spec) => loadCar(spec, SOON)));
export const isLoaded = (spec: CarSpec): boolean => kits.has(idOf(spec));

export function carKit(spec: CarSpec): CarKit {
  const kit = kits.get(idOf(spec));
  if (!kit) throw new Error(`${spec.name} is not loaded yet`);
  return kit;
}

const sharp = new Map<string, Promise<THREE.Texture>>();

/** Twice as sharp paint for the car the player looks at. */
export function sharpPaint(spec: CarSpec): Promise<THREE.Texture> {
  const id = idOf(spec);
  const known = sharp.get(id) ?? inTurn(LATER, () => loadPicture(`cars/${id}_sharp`, true));
  sharp.set(id, known);
  return known;
}
