import * as THREE from 'three';
import { letItSnow, put, spot, type Props, type PropName } from '../maps/kit';
import { empty, within } from '../maps/world';
import type { Point } from './contour';
import { LIFT, bridges, plan } from './layout';
import type { TownId } from './plans';
import { mountWheels } from './wheels';
import { townNow } from './which';

// Something is always on its way: two cars drive around the town all the time, they come from the horizon and leave to it.
const SPEED = 7.5; // m/s
const LANE = 1.9; // metres beside the middle of the street
const HIGH = 0.5; // of the bridges, see art/props/yardrows
const REACH = 5.5; // metres to each side of the middle of a bridge
const WHO: Record<TownId, readonly { name: PropName; size: number; back: boolean; start: number }[]> = {
  yard: [{ name: 'towtruck', size: 1, back: false, start: 0.24 }, { name: 'van', size: 0.95, back: true, start: 0.42 }],
  winter: [{ name: 'snowplough', size: 0.95, back: false, start: 0.24 }, { name: 'van', size: 0.95, back: true, start: 0.42 }],
  jungle: [{ name: 'towtruck', size: 1, back: false, start: 0.3 }, { name: 'van', size: 0.95, back: true, start: 0.42 }],
};
export const traffic = new THREE.Group();
const STEERS = 2; // how much further the front wheels turn than the car still has to
let cars: { group: THREE.Group; metres: number; back: boolean; size: number; driven: number; steer: number; roll: (metres: number, steer: number) => void }[] = [];
let way: { points: readonly Point[]; at: number[]; long: number } = { points: [], at: [], long: 1 };
let shown: TownId | null = null;
export const trafficModels = (): PropName[] => WHO[townNow()].map(({ name }) => name);

/** Puts the cars of the town on the road, once their models are there. */
export function startTraffic(props: Props, floor: number): void {
  if (shown === townNow() || !trafficModels().every((name) => props.has(name))) return;
  shown = townNow();
  empty(traffic);
  const { points } = plan().outer;
  const at = [0];
  points.slice(1).forEach((p, i) => at.push((at[i] as number) + Math.hypot(p.x - (points[i] as Point).x, p.z - (points[i] as Point).z)));
  way = { points, at, long: at[at.length - 1] as number };
  cars = WHO[shown].map(({ name, size, back, start }) => {
    const group = new THREE.Group();
    traffic.add(group);
    group.scale.setScalar(size);
    letItSnow(shown === 'winter', floor);
    within(group, () => put(props, name, [spot(0, 0, 0, 1)]));
    letItSnow(false); // none stays on wheels that turn
    const roll = within(group, () => mountWheels(props, name));
    return { group, metres: start * way.long, back, size, driven: 0, steer: 0, roll };
  });
}

const rise = (x: number, z: number): number => Math.max(0, ...bridges().map((b) => {
  const far = Math.hypot(b.x - x, b.z - z);
  return far < REACH ? HIGH * (0.5 + 0.5 * Math.cos((Math.PI * far) / REACH)) : 0;
}));

export function updateTraffic(dt: number): void {
  for (const car of cars) {
    car.metres = (car.metres + dt * SPEED) % way.long;
    const metres = car.back ? way.long - car.metres : car.metres;
    const i = Math.max(0, way.at.findIndex((far) => far > metres) - 1);
    const [a, b] = [way.points[i], way.points[i + 1]];
    if (!a || !b) continue;
    const long = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const t = (metres - (way.at[i] as number)) / long;
    const [dx, dz] = [((b.x - a.x) / long) * (car.back ? -1 : 1), ((b.z - a.z) / long) * (car.back ? -1 : 1)];
    const [x, z] = [a.x + (b.x - a.x) * t - dz * LANE, a.z + (b.z - a.z) * t + dx * LANE];
    const { fine } = plan();
    const inside = x > fine.x && x < fine.x + fine.wide && z > fine.z && z < fine.z + fine.deep;
    car.group.position.set(x, rise(x, z) + (inside ? 0 : LIFT + 0.07), z);
    const turn = Math.atan2(-dz, dx);
    const off = Math.atan2(Math.sin(turn - car.group.rotation.y), Math.cos(turn - car.group.rotation.y));
    car.group.rotation.y += Math.abs(off) > 1 ? off : off * Math.min(1, dt * 5);
    car.steer += ((Math.abs(off) > 1 ? 0 : Math.max(-0.4, Math.min(0.4, off * STEERS))) - car.steer) * Math.min(1, dt * 6);
    car.driven += (dt * SPEED) / car.size;
    car.roll(car.driven, car.steer);
  }
}
