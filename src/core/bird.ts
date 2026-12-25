import { Vector3 } from 'three';
import { clamp } from './math';
import { camera, clearAir, endClearAir, view } from './renderer';

// The view from above for building: almost straight down, so a finger hits what it points at, but things still have a height.
const PITCH = (80 * Math.PI) / 180;
const FOV = 40;
const [LOWEST, HIGHEST] = [170, 1500];
const [NEAR, NEAR_BELOW] = [60, camera.near]; // far from everything, so paper and cardboard do not flicker through each other
interface Limits { left: number; right: number; back: number; front: number }
let limits: Limits = { left: 0, right: 0, back: 0, front: 0 };
const eye = { x: 0, z: 0, up: 900 };

function aim(): void {
  eye.x = clamp(eye.x, limits.left, limits.right);
  eye.z = clamp(eye.z, limits.back, limits.front);
  eye.up = clamp(eye.up, LOWEST, HIGHEST);
  camera.position.set(eye.x, eye.up * Math.sin(PITCH), eye.z + eye.up * Math.cos(PITCH));
  camera.lookAt(eye.x, 0, eye.z);
  camera.updateMatrixWorld();
  clearAir(eye.x, eye.z, eye.up * Math.tan((FOV * Math.PI) / 360) * Math.max(1, view.width / view.height) * 1.1);
}

/** Flies over a piece of the ground so that all of it can be seen. */
export function lookDown(piece: Limits, world: Limits = limits): void {
  limits = world;
  camera.clearViewOffset();
  camera.fov = FOV;
  camera.near = NEAR;
  camera.updateProjectionMatrix();
  const half = Math.tan((FOV * Math.PI) / 360);
  eye.x = (piece.left + piece.right) / 2;
  eye.z = (piece.back + piece.front) / 2;
  eye.up = Math.max((piece.front - piece.back) / 2 / half, (piece.right - piece.left) / 2 / half / (view.width / view.height)) * 1.06;
  aim();
}
/** Back to the ground. */
export function land(): void {
  camera.near = NEAR_BELOW;
  camera.updateProjectionMatrix();
  endClearAir();
}
/** The picture has a new size. */
export const lookAgain = aim;

const ray = new Vector3();
/** Ground under a pixel, at the height `y`. */
export function groundAt(px: number, py: number, y = 0): { x: number; z: number } {
  ray.set((px / view.width) * 2 - 1, 1 - (py / view.height) * 2, 0.5).unproject(camera).sub(camera.position);
  const t = (y - camera.position.y) / ray.y;
  return { x: camera.position.x + ray.x * t, z: camera.position.z + ray.z * t };
}

/** Slides the ground with the fingers and keeps the place under them while coming closer. */
export function slide(dx: number, dy: number, closer: number, px: number, py: number): void {
  const before = groundAt(px - dx, py - dy);
  eye.up /= closer;
  aim();
  const after = groundAt(px, py);
  eye.x += before.x - after.x;
  eye.z += before.z - after.z;
  aim();
}
export const height = (): number => eye.up;
export const middle = (): { x: number; z: number } => ({ x: eye.x, z: eye.z });
