import { orbit } from '../core/camera';
import { aimSun, scene } from '../core/renderer';
import { headingAt, pointAt } from '../maps/track';
import { createModel, type CarModel } from '../vehicles/model';
import type { CarSpec } from '../vehicles/specs';

const SPOT = 26; // metres after the start line, so the arch stands in the background
let model: CarModel | null = null;
let angle = 0;

export function closeShowroom(): void {
  if (!model) return;
  scene.remove(model.root);
  model.dispose();
  model = null;
}

/** Parks the chosen car on the track for the menu. */
export function showCar(spec: CarSpec): void {
  closeShowroom();
  model = createModel(spec);
  const p = pointAt(SPOT);
  model.root.position.set(p.x, 0.02, p.z);
  model.root.rotation.y = headingAt(SPOT);
  model.exhaust.set(0);
  scene.add(model.root);
  aimSun(p.x, p.z);
}

export function updateShowroom(dt: number): void {
  if (!model) return;
  angle += dt * 0.35;
  orbit(model.root.position.x, model.root.position.z, 0.75 + Math.sin(angle) * 0.9);
}
