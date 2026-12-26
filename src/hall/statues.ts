import * as THREE from 'three';
import { STEPS } from '../career/hall';
import { isLoaded, carKit, loadCar } from '../vehicles/library';
import { glowing } from '../vehicles/materials';
import { castIn } from '../vehicles/metals';
import { createModel, type CarModel } from '../vehicles/model';
import { SPECS, type CarSpec } from '../vehicles/specs';

// Statues are the cars themselves, cast in wood or metal. Each is made once and kept while the hall is open.
interface Statue { model: CarModel; skin: THREE.Material }
const made = new Map<string, Statue>();

export const specOf = (car: string): CarSpec => SPECS.find(({ name }) => name === car) as CarSpec;

/** The statue of a car at a step from 1 to 4, or nothing while its files are on their way; `again` is called when they are here. */
export function statueOf(car: string, step: number, again: () => void): THREE.Group | null {
  const metal = STEPS[step - 1]?.metal;
  const spec = specOf(car);
  if (!metal) return null;
  if (!isLoaded(spec)) {
    void loadCar(spec).then(again);
    return null;
  }
  const key = `${car}|${metal}`;
  const known = made.get(key);
  if (known) return known.model.root;
  const model = createModel(spec);
  const skin = castIn(carKit(spec), metal, spec.color);
  model.exhaust.set(0);
  model.ground.forEach((o) => (o.visible = false));
  model.root.traverse((o) => {
    if (o instanceof THREE.Mesh && (o.castShadow || o.material === glowing)) o.material = skin; // glass and lamps are cast as well
  });
  made.set(key, { model, skin });
  return model.root;
}

export function forgetStatues(): void {
  for (const { model, skin } of made.values()) {
    model.root.removeFromParent();
    model.dispose();
    skin.dispose();
  }
  made.clear();
}
