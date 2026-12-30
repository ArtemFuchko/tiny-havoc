import { orbit } from '../core/camera';
import { angleDelta, damp } from '../core/math';
import { aimSun, scene } from '../core/renderer';
import type { Parked } from '../core/snapshot';
import { headingAt, pointAt } from '../maps/track';
import { isLoaded, loadCar } from '../vehicles/library';
import { animateParts, createModel, type CarModel } from '../vehicles/model';
import { lookOf, type Look, type Spot } from '../garage/profile';
import type { CarSpec } from '../vehicles/specs';
import type { Figure } from '../secret/figure';
import { giveRide, sitsOn } from '../secret/rider';
import { isTown, parkingOf } from '../town/town';
import { isLooking } from '../town/view';

const SPOT = 26; // metres after the start line, so the arch stands in the background
let model: CarModel | null = null;
let rider: Figure | null = null;
let wanted: CarSpec | null = null;
let angle = 0;
let view = 0.75;
let focus: Spot | null = null;

export function closeShowroom(): void {
  wanted = null;
  if (!model) return;
  rider?.dispose();
  rider = null;
  scene.remove(model.root);
  model.dispose();
  model = null;
}

/** Where the car stands and which way it looks, for a photo. */
export const parkedCar = (): Parked | null => (model ? { x: model.root.position.x, y: model.root.position.y, z: model.root.position.z, turn: model.root.rotation.y } : null);

/** Parks the chosen car for the menu: in front of its garage, or on the track when the maps are open. */
export function showCar(spec: CarSpec, spot: Spot | null = null, look: Look = lookOf(spec.name)): void {
  focus = spot;
  closeShowroom();
  wanted = spec;
  if (!isLoaded(spec)) {
    void loadCar(spec).then(() => wanted === spec && showCar(spec, spot, look));
    return;
  }
  model = createModel(spec, look, true);
  const p = isTown() ? parkingOf(spec.name) : pointAt(SPOT);
  model.root.position.set(p.x, p.y + 0.02, p.z);
  model.root.rotation.y = isTown() ? 0 : headingAt(SPOT);
  model.exhaust.set(0);
  scene.add(model.root);
  aimSun(p.x, p.z, p.y);
  const shown = model;
  if (sitsOn(spec.name)) giveRide(spec.name, shown.body, () => model === shown, (figure) => (rider = figure));
}

export function updateShowroom(dt: number): void {
  if (!model) return;
  angle += dt * 0.35;
  rider?.update(dt);
  animateParts(model, 6, Math.sin(angle * 3) * 0.06, 0, dt); // a light breeze
  // Turns to the part that is being decorated, otherwise swings around the car. 0 is right in front of it.
  const aim = focus === 'hood' ? 0.45 : focus === 'doors' ? 1.35 : 0.75 + Math.sin(angle) * 0.9;
  const { position, rotation } = model.root;
  view += angleDelta(view, aim) * damp(4, dt);
  if (isLooking()) return;
  orbit(position.x, position.y, position.z, view - rotation.y, focus === 'hood' ? 6.4 : 4.4);
}
