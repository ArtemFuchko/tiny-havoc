import { sound } from '../audio/sounds';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { splash } from '../core/wet';
import { t } from '../i18n';
import { PIN, pins, type Pin } from '../maps/pins';
import { TRACK_LENGTH, pointAt } from '../maps/track';

// Snowman bowling. Every snowman costs a little speed and fills the super a little: whoever is in a hurry drives past, whoever wants to strike soon goes right through the middle.
const COSTS = 0.965; // share of the speed that is left
const FILLS = 0.05; // of the super meter
const STRIKE = { fills: 0.1, row: 0.07 }; // one in every row: all ten fall, row after row
const CAR = 1.15; // half as wide as a car
const LONG = 1.8; // metres from its middle to its nose
const HIGH = 2.6; // metres over the road, from there on it flies over them
const BUCKET = 5; // seconds with a bucket on the roof

const runs = new Map<Racer, { bowl: number; rows: Set<number>; at: number }>();
/** How many strikes the player has made since the page was opened. */
export let strikes = 0;

const ahead = (pin: Pin, car: Racer): number => (((pin.metres - car.progress) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;

function fall(pin: Pin, car: Racer, late = 0): void {
  Object.assign(pin, { since: -late, fast: car.speed, side: Math.sign(pin.offset - car.offset) || 1 });
}

function hit(pin: Pin, car: Racer): void {
  fall(pin, car);
  for (const key of ['speed', 'vx', 'vz'] as const) car[key] *= COSTS;
  const run = runs.get(car);
  const now = run && run.bowl === pin.bowl && state.elapsed - run.at < 2 ? run : { bowl: pin.bowl, rows: new Set<number>(), at: state.elapsed };
  now.rows.add(pin.row);
  runs.set(car, now);
  if (state.mode !== 'ghost') car.superMeter = Math.min(1, car.superMeter + FILLS);
  const p = pointAt(pin.metres);
  sound('snowman', { x: p.x - p.tz * pin.offset, z: p.z + p.tx * pin.offset });
  if (car.isPlayer) splash('snow', 1, 0.35);
  if (now.rows.size === PIN.rows - 1) car.bucket = BUCKET;
  if (now.rows.size === PIN.rows) strike(car, pin.bowl);
}

function strike(car: Racer, bowl: number): void {
  runs.delete(car);
  if (state.mode !== 'ghost') car.superMeter = Math.min(1, car.superMeter + STRIKE.fills);
  for (const pin of pins) if (pin.bowl === bowl && pin.since === -1) fall(pin, car, (PIN.rows - pin.row) * STRIKE.row + 0.01);
  if (!car.isPlayer) return;
  strikes++;
  state.news = t('STRIKE!');
}

export function updateSkittles(dt: number): void {
  for (const car of state.racers) car.bucket = Math.max(0, car.bucket - dt);
  for (const pin of pins) {
    if (pin.since !== -1) {
      pin.since += dt;
      // Back again, but never under a car.
      if (pin.since > PIN.lies && !state.racers.some((car) => Math.abs(ahead(pin, car)) < 14 && Math.abs(car.offset - pin.offset) < 5)) pin.since = -1;
      continue;
    }
    const car = state.racers.find((car) => {
      const far = ahead(pin, car);
      return !car.route && !car.out && far < LONG && far > -LONG - Math.max(0, car.speed) * dt * 1.2 && Math.abs(car.offset - pin.offset) < PIN.wide + CAR && car.y - car.road < HIGH;
    });
    if (car) hit(pin, car);
  }
}
