import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { enqueue, inTurn, AHEAD } from './queue';
import { renderer } from './renderer';

// Loads the files made by the scripts in `art/`: packed shapes and their paint.
const shapes = import.meta.glob<string>('../assets/*/*.glb', { query: '?url', import: 'default', eager: true });
const pictures = import.meta.glob<string>('../assets/*/*.webp', { query: '?url', import: 'default', eager: true });
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const painter = new THREE.TextureLoader();

function address(list: Record<string, string>, file: string): string {
  const url = list[`../assets/${file}`];
  if (!url) throw new Error(`No such model file: ${file}`);
  return url;
}

/** Colours are stored as sRGB, all other maps as plain numbers. */
export async function loadPicture(file: string, isColor: boolean): Promise<THREE.Texture> {
  const texture = await enqueue(file, () => painter.loadAsync(address(pictures, `${file}.webp`)));
  texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.flipY = false;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

/** Named nodes of a model and the notes the art script left for the game. */
export async function loadShape(file: string): Promise<{ nodes: Map<string, THREE.Object3D>; notes: Record<string, unknown> }> {
  const { scene } = await enqueue(file, () => loader.loadAsync(address(shapes, `${file}.glb`)));
  scene.updateMatrixWorld(true);
  return { nodes: new Map(scene.children.map((node) => [node.name, node])), notes: scene.userData };
}

const warmed = new Set<string>();
/** Brings files as far as the memory of the browser, so they are there at once when a race asks for them. Nothing is unpacked, a race that is going on does not feel it. */
export function warm(starts: readonly string[]): void {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  for (const [file, url] of Object.entries({ ...shapes, ...pictures })) {
    const name = file.slice('../assets/'.length);
    if (warmed.has(url) || name.includes('_sharp') || !starts.some((start) => name.startsWith(start))) continue;
    warmed.add(url);
    void inTurn(AHEAD, () => enqueue(name, async () => (await fetch(url, { priority: 'low' })).blob())).catch(() => warmed.delete(url));
  }
}
