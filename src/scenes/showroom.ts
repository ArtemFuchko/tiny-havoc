import { orbit } from '../core/camera';
import { angleDelta, damp } from '../core/math';
import { aimSun, scene } from '../core/renderer';
import { STAGE, UP, isHome, turnStage } from '../home/home';
import { isFixed } from '../home/repairs';
import { headingAt, pointAt } from '../maps/track';
import { isLoaded, loadCar } from '../vehicles/library';
import { animateParts, createModel, type CarModel } from '../vehicles/model';
import { lookOf, type Look, type Spot } from '../garage/profile';
import type { CarSpec } from '../vehicles/specs';
import { isTouring } from './tour';

const SPOT = 26; // metres after the start line, so the arch stands in the background
const CORNER = 0.75; // radians, from here the corner of the garage is behind the car
let model: CarModel | null = null;
let wanted: CarSpec | null = null;
let angle = 0;
let view = 0.75;
let focus: Spot | null = null;
let heading = 0; // of the car on the turning stage

export function closeShowroom(): void {
  wanted = null;
  if (!model) return;
  scene.remove(model.root);
  model.dispose();
  model = null;
}

const onStage = (): boolean => isHome() && isFixed('stage');

/** Parks the chosen car for the menu: in the player's garage, or on the track when the maps are open. */
export function showCar(spec: CarSpec, spot: Spot | null = null, look: Look = lookOf(spec.name)): void {
  focus = spot;
  closeShowroom();
  wanted = spec;
  if (!isLoaded(spec)) {
    void loadCar(spec).then(() => wanted === spec && showCar(spec, spot, look));
    return;
  }
  model = createModel(spec, look, true);
  const p = isHome() ? { x: 0, y: UP + (onStage() ? STAGE : 0), z: 0 } : pointAt(SPOT);
  model.root.position.set(p.x, p.y + 0.02, p.z);
  model.root.rotation.y = isHome() ? (onStage() ? heading : 0) : headingAt(SPOT);
  model.exhaust.set(0);
  scene.add(model.root);
  aimSun(p.x, p.z, p.y);
}

export function updateShowroom(dt: number): void {
  if (!model) return;
  angle += dt * 0.35;
  animateParts(model, 6, Math.sin(angle * 3) * 0.06, 0, dt); // a light breeze
  // Turns to the part that is being decorated, otherwise swings around the car. 0 is right in front of it.
  const aim = focus === 'hood' ? 0.45 : focus === 'doors' ? 1.35 : 0.75 + Math.sin(angle) * 0.9;
  const { position, rotation } = model.root;
  if (onStage()) { // the stage turns and the camera stands
    if (focus) heading += angleDelta(heading, aim - CORNER) * damp(4, dt);
    else heading += dt * 0.45;
    rotation.y = heading;
    turnStage(heading);
    view = CORNER + heading;
  } else view += angleDelta(view, aim) * damp(4, dt);
  if (isTouring()) return;
  orbit(position.x, position.y, position.z, view - rotation.y, focus === 'hood' ? 6.4 : 4.4);
}
