import { Group, Vector3 } from 'three';
import { dust, sparkle } from '../core/fx';
import type { Racer } from '../core/types';
import { arrivedProps, put, spot } from '../maps/kit';
import { above } from '../maps/stunts';
import { empty, within } from '../maps/world';
import { sitsOn } from '../secret/rider';
import { seatOf } from '../secret/seats';
import { townNow } from '../town/which';
import type { CarModel } from '../vehicles/model';

// What the jungle does to a car for a while: a small monkey dances on the roof of whoever has been robbed, and whoever has run into a coconut rolls along between its halves, only the wheels look out.
const JUMPS = 0.3; // seconds until the monkey is on the roof
const LEAVES = 0.45; // ... and until it is gone
const HEAD = 1.05; // metres of whoever sits there already
const SHELL = 2.75; // how much larger than in its file: around the longest car
const OPENS = 0.35; // seconds in which the shell bursts

interface Guest { group: Group; since: number; parts: Group[] }
const guests = { monkey: new WeakMap<Racer, Guest>(), nut: new WeakMap<Racer, Guest>() };

function make(car: Racer, model: CarModel, kind: 'monkey' | 'nut'): void {
  const props = car[kind] > 0 ? arrivedProps(kind === 'nut' ? 'junglestunts' : 'junglemonkey') : null;
  if (!props) return;
  const group = new Group();
  const parts = kind === 'nut' ? [-1, 1].map((side) => {
    const half = new Group();
    within(half, () => put(props, 'nut_half', [spot(0, 0, 0, SHELL)]));
    half.rotation.x = (side * -Math.PI) / 2; // two bowls with their open sides together
    group.add(half);
    return half;
  }) : [];
  if (kind === 'monkey') within(group, () => put(props, 'monkey_dance', [spot(0, 0, 0, 1)]));
  model.body.add(group);
  guests[kind].set(car, { group, since: 0, parts });
}

function away(car: Racer, kind: 'monkey' | 'nut', { group, parts }: Guest): void {
  group.removeFromParent();
  for (const part of parts) empty(part);
  empty(group);
  guests[kind].delete(car);
}

function dance(car: Racer, { group, since }: Guest): void {
  const [x, y, z] = seatOf(car.spec.name);
  const top = y - 0.1 + (car.isPlayer && sitsOn(car.spec.name, townNow()) ? HEAD : 0);
  const comes = Math.max(0, 1 - since / JUMPS);
  const gone = Math.max(0, 1 - car.monkey / LEAVES);
  const hop = Math.abs(Math.sin(since * 8.5));
  group.position.set(x - gone * gone * 5, top + comes * 2.6 + hop * 0.22 + gone * 3 - gone * gone, z + gone * 3.4);
  group.rotation.set(Math.sin(since * 8.5) * 0.16, Math.floor(since * 1.35) * (Math.PI / 2) * (since % 2 < 1 ? 1 : -1) + since * 1.4, gone * 5);
  group.scale.set(1.25, 1.25 * (0.9 + hop * 0.18), 1.25);
}

const at = new Vector3();
function roll(car: Racer, model: CarModel, { group, parts, since }: Guest): void {
  const opens = Math.max(0, 1 - car.nut / OPENS);
  const closes = Math.min(1, since / 0.12);
  group.position.set(0, 1.05, 0);
  group.rotation.z = -since * 9 * (1 - opens);
  parts.forEach((part, i) => {
    const side = i ? 1 : -1;
    part.position.z = side * ((1 - closes) * 3 + opens * 4);
    part.position.y = opens * 1.6;
    part.scale.set(1.12, 0.62, 0.62);
  });
  if (Math.random() < 0.3) {
    const { x, y, z } = above(car);
    dust(x, y, z);
  }
  if (opens > 0 && opens < 0.12) sparkle(at.copy(model.root.position).setY(model.root.position.y + 1.5), '#fffaf0');
}

export function carryGuest(car: Racer, model: CarModel, dt: number): void {
  for (const kind of ['monkey', 'nut'] as const) {
    const guest = guests[kind].get(car);
    if (!guest) {
      make(car, model, kind);
      continue;
    }
    guest.since += dt;
    if (car[kind] <= 0) away(car, kind, guest);
    else if (kind === 'monkey') dance(car, guest);
    else roll(car, model, guest);
  }
}
