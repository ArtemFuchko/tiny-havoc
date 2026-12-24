import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { renderer } from '../core/renderer';
import { SPECS, type CarSpec } from './specs';

// Finished car models. They are made by the scripts in `art/`, see `art/README.md`.
export type Vec = readonly [number, number, number];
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

const shapes = import.meta.glob<string>('../assets/cars/*.glb', { query: '?url', import: 'default', eager: true });
const pictures = import.meta.glob<string>('../assets/cars/*.webp', { query: '?url', import: 'default', eager: true });
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const painter = new THREE.TextureLoader();
const kits = new Map<string, CarKit>();
const pending = new Map<string, Promise<CarKit>>();

function address(list: Record<string, string>, file: string): string {
  const url = list[`../assets/cars/${file}`];
  if (!url) throw new Error(`No such car file: ${file}`);
  return url;
}

async function picture(file: string, colorSpace: THREE.ColorSpace): Promise<THREE.Texture> {
  const texture = await painter.loadAsync(address(pictures, file));
  texture.colorSpace = colorSpace;
  texture.flipY = false;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

async function load(id: string): Promise<CarKit> {
  const [shape, color, data] = await Promise.all([
    loader.loadAsync(address(shapes, `${id}.glb`)),
    picture(`${id}_color.webp`, THREE.SRGBColorSpace),
    picture(`${id}_data.webp`, THREE.NoColorSpace),
  ]);
  const notes = shape.scene.userData as Pick<CarKit, 'hubs' | 'marks' | 'pivots'>;
  const nodes = new Map(shape.scene.children.map((node) => [node.name, node]));
  const kit = { nodes, hubs: notes.hubs, marks: notes.marks, pivots: notes.pivots, color, data };
  kits.set(id, kit);
  return kit;
}

const idOf = (spec: CarSpec): string => spec.name.toLowerCase();

export function loadCar(spec: CarSpec): Promise<CarKit> {
  const id = idOf(spec);
  const known = pending.get(id) ?? load(id);
  pending.set(id, known);
  return known;
}

export const loadAllCars = (): Promise<unknown> => Promise.all(SPECS.map(loadCar));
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
  const known = sharp.get(id) ?? picture(`${id}_sharp.webp`, THREE.SRGBColorSpace);
  sharp.set(id, known);
  return known;
}
