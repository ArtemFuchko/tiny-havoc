import type { Object3D } from 'three';
import { lookOf } from '../garage/profile';
import { SOON } from '../core/queue';
import { isLoaded, loadCar } from '../vehicles/library';
import { createModel, type CarModel } from '../vehicles/model';
import { SPECS } from '../vehicles/specs';
import { LIFT, lotOf } from './layout';
import { PARKING } from './places';

// Every car waits in front of its own garage, the chosen one belongs to the showroom.
const parked = new Map<string, { model: CarModel; look: string }>();

/** `again` is called when the files of a car have arrived. */
export function park(town: Object3D, chosen: string, again: () => void): void {
  for (const spec of SPECS) {
    const look = JSON.stringify(lookOf(spec.name));
    let car = parked.get(spec.name);
    if (car && car.look !== look) {
      town.remove(car.model.root);
      car.model.dispose();
      parked.delete(spec.name);
      car = undefined;
    }
    if (!car && spec.name !== chosen && isLoaded(spec)) {
      const model = createModel(spec, lookOf(spec.name));
      model.exhaust.set(0);
      model.detail.near.forEach((o) => (o.visible = false));
      model.detail.far.forEach((o) => (o.visible = true));
      town.add(model.root);
      parked.set(spec.name, (car = { model, look }));
    } else if (!car && spec.name !== chosen) void loadCar(spec, SOON).then(again, () => undefined);
    if (!car) continue;
    const { x, z } = lotOf(spec.name);
    car.model.root.position.set(x + PARKING.x, LIFT + 0.08, z + PARKING.z);
    car.model.root.visible = spec.name !== chosen;
  }
}
