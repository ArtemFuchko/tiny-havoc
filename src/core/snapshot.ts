import { Vector3 } from 'three';
import { gaze } from './camera';
import { camera, render, renderer, resize } from './renderer';

// A picture of a car from the front, taken in the scene as it is now, without anything that lies over it on the page.
const LENS = { far: 10.6, turn: 0.62, high: 2.6, look: 1.3, fov: 32, near: 6.4 }; // metres, and how far aside of its nose the camera stands; what is closer than `near` does not stand in the way
export interface Parked { x: number; y: number; z: number; turn: number }

export function snapshot({ x, y, z, turn }: Parked, wide: number, high: number): HTMLCanvasElement {
  const picture = Object.assign(document.createElement('canvas'), { width: wide, height: high });
  const before = { at: camera.position.clone(), turn: camera.quaternion.clone(), up: camera.up.clone(), fov: camera.fov, near: camera.near, points: renderer.getPixelRatio() };
  const angle = turn - LENS.turn;
  renderer.setPixelRatio(1);
  renderer.setSize(wide, high, false);
  camera.up.set(0, 1, 0);
  gaze(new Vector3(x + Math.cos(angle) * LENS.far, y + LENS.high, z - Math.sin(angle) * LENS.far), new Vector3(x, y + LENS.look, z), LENS.fov);
  camera.clearViewOffset();
  camera.aspect = wide / high;
  camera.near = LENS.near;
  camera.updateProjectionMatrix();
  render();
  picture.getContext('2d')?.drawImage(renderer.domElement, 0, 0, wide, high);
  camera.position.copy(before.at);
  camera.quaternion.copy(before.turn);
  camera.up.copy(before.up);
  Object.assign(camera, { fov: before.fov, near: before.near });
  renderer.setPixelRatio(before.points);
  resize();
  return picture;
}
