import { Group } from 'three';
import { sound } from '../audio/sounds';
import type { Racer } from '../core/types';
import { arrivedProps, put, spot } from '../maps/kit';
import { empty, within } from '../maps/world';
import { sitsOn } from '../secret/rider';
import { seatOf } from '../secret/seats';
import type { CarModel } from '../vehicles/model';

// Whoever has driven through a group of snowmen wears a bucket of theirs for a while.
const POPS = 0.22; // seconds until it sits
const FLIES = 0.45; // ... and until it is gone
const HEAD = 1.05; // metres the penguin on the roof is high

const worn = new WeakMap<Racer, { bucket: Group; since: number }>();

export function wearBucket(car: Racer, model: CarModel, dt: number): void {
  const has = worn.get(car);
  if (!has) {
    const props = car.bucket > 0 ? arrivedProps('bowling') : null;
    if (!props) return;
    const bucket = new Group();
    within(bucket, () => put(props, 'pin_bucket', [spot(0, 0, 0, 1)]));
    model.body.add(bucket);
    worn.set(car, { bucket, since: 0 });
    return;
  }
  has.since += dt;
  const { bucket, since } = has;
  const [x, y, z] = seatOf(car.spec.name);
  const top = y - 0.12 + (car.isPlayer && sitsOn(car.spec.name, 'winter') ? HEAD : 0);
  const drop = Math.max(0, 1 - since / POPS);
  const gone = Math.max(0, 1 - car.bucket / FLIES);
  bucket.position.set(x - gone * gone * 7, top + drop * 2.4 + gone * 3.2 - gone * gone * 1.4, z + gone * 1.6);
  bucket.rotation.set(gone * 4, since * 0.2, 0.1 + Math.sin(since * 13) * 0.07 * Math.max(0, 1 - since / 1.4) + gone * 6);
  bucket.scale.setScalar(1.05 + 0.25 * Math.sin(Math.min(1, since / (POPS * 1.8)) * Math.PI));
  if (since - dt < POPS && since >= POPS && car.isPlayer) sound('bump', car);
  if (car.bucket > 0) return;
  bucket.removeFromParent();
  empty(bucket);
  worn.delete(car);
}
