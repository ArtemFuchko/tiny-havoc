import * as THREE from 'three';
import { isLoaded, carKit, loadCar } from '../vehicles/library';
import { glowing } from '../vehicles/materials';
import { castIn, type Cast } from '../vehicles/metals';
import { createModel, type CarModel } from '../vehicles/model';
import { SPECS, type CarSpec } from '../vehicles/specs';

// Statues are the cars themselves, cast in metal, carved in wood, or shaped of what lies around: snow, cement, moss. Each is made once and kept while the hall is open.
interface Statue { model: CarModel; skin: THREE.Material }
const made = new Map<string, Statue>();

const specOf = (car: string): CarSpec => SPECS.find(({ name }) => name === car) as CarSpec;
export const colorOf = (car: string): string => specOf(car).color;

/** The statue of a car, or nothing while its files are on their way; `again` is called when they are here. */
export function statueOf(car: string, cast: Cast, mirror: THREE.Texture, again: () => void): THREE.Group | null {
  const spec = specOf(car);
  if (!isLoaded(spec)) {
    void loadCar(spec).then(again);
    return null;
  }
  const key = `${car}|${cast}`;
  const known = made.get(key);
  if (known) return known.model.root;
  const model = createModel(spec);
  const skin = castIn(carKit(spec), cast, spec.color, mirror);
  model.exhaust.set(0);
  model.ground.forEach((o, i) => (o.visible = !i)); // its shadow on the plinth, no neon
  model.root.traverse((o) => {
    if (o instanceof THREE.Mesh && (o.castShadow || o.material === glowing)) o.material = skin; // glass and lamps are cast as well
  });
  made.set(key, { model, skin });
  return model.root;
}

/** The full shape for who is close, the light one for everybody else. */
export function showFull(full: (car: string) => boolean): void {
  for (const [key, { model }] of made) {
    const near = full(key.split('|')[0] as string);
    if (model.detail.near[0]?.visible === near) continue;
    model.detail.near.forEach((o) => (o.visible = near));
    model.detail.far.forEach((o) => (o.visible = !near));
  }
}

export function forgetStatues(): void {
  for (const { model, skin } of made.values()) {
    model.root.removeFromParent();
    model.dispose();
    skin.dispose();
  }
  made.clear();
}
