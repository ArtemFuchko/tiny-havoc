import { sound } from '../audio/sounds';
import { angleDelta, clamp } from '../core/math';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t } from '../i18n';
import { ASIDE, CAPS, LANDS, TRUNK, upTo } from '../maps/jungle/tricks';
import { TRACK_LENGTH, headingAt, plan } from '../maps/track';

// What throws cars through the air in the jungle: three mushrooms in a row, and an elephant that sneezes. A throw always ends where the next cap or the road is, whatever the speed of the car.
const DIPS = 2.3; // metres under the top where a car still gets onto a cap, below that it drives under it
const STEM = 2.9; // metres around the stem of a mushroom, a car bounces off there
const SLOWEST = 0.8; // share of the top speed a throw gives at least
const BLAST = 1.12; // ... and a sneeze
const NARROW = 0.05; // radians a car may still look aside after the last throw

/** When something last threw a car, by its place in the plan: `caps[row][mushroom]`, `sneezes[elephant]`. The files that draw them look here. */
export const thrown = { caps: [] as number[][], sneezes: [] as number[], feats: 0 }; // `feats`: all three mushrooms or a sneeze, by the player
const chain = new WeakMap<Racer, number>(); // mushrooms in a row
export function resetThrows(): void {
  thrown.caps = (plan.hops ?? []).map(() => CAPS.map(() => -99));
  thrown.sneezes = (plan.sneezes ?? []).map(() => -99);
}

const behind = (car: Racer, metres: number): number => (((car.progress - metres) % TRACK_LENGTH) + TRACK_LENGTH * 1.5) % TRACK_LENGTH - TRACK_LENGTH / 2;

/** Up in the air, and down again `far` metres further, `high` over the road there and `aside` metres from its middle. */
function throwCar(car: Racer, far: number, high: number, aside: number | null, least: number): void {
  const road = headingAt(car.progress);
  car.speed = Math.max(car.speed, car.top * least);
  car.vy = upTo(car.y - car.road, high, far, car.speed);
  const away = angleDelta(road, car.heading);
  car.heading = road + (aside === null ? clamp(away, -NARROW, NARROW) : -Math.atan2(aside - car.offset, far));
  Object.assign(car, { vx: Math.cos(car.heading) * car.speed, vz: -Math.sin(car.heading) * car.speed, air: true, y: car.y + 0.1 });
}

function onCap(car: Racer, row: number, at: number, side: number, i: number): void {
  const cap = CAPS[i];
  const next = CAPS[i + 1];
  if (!cap) return;
  const [far, aside, high] = [behind(car, at + cap.far), car.offset - side * ASIDE, car.y - car.road];
  const away = Math.hypot(far, aside);
  if (away > cap.wide) return;
  if (high > cap.high - DIPS && high < cap.high + 1.2 && car.vy < 6) {
    throwCar(car, (next?.far ?? LANDS) - cap.far - far, next?.high ?? 0, next ? side * ASIDE + aside * 0.4 : null, SLOWEST);
    (thrown.caps[row] ??= [])[i] = state.elapsed;
    chain.set(car, i ? (chain.get(car) ?? 0) + 1 : 1);
    sound('boing', car);
    if (car.isPlayer && !next && chain.get(car) === CAPS.length) {
      state.news = t('TRIPLE HOP!');
      thrown.feats++;
    }
  } else if (i && high < cap.high - DIPS && away < STEM) {
    // Under the cap the stem is in the way: it gives in and pushes the car aside.
    const push = aside < 0 ? -1 : 1;
    const { x, z } = { x: -Math.sin(-headingAt(car.progress)), z: Math.cos(headingAt(car.progress)) };
    car.vx += x * push * 16;
    car.vz += z * push * 16;
    if (car.jolt <= 0) sound('bounce', car);
    car.jolt = Math.max(car.jolt, 0.3);
  }
}

function onTrunk(car: Racer, i: number, at: number, side: number): void {
  const far = behind(car, at);
  if (far < -2.5 || far > 3 || car.vy > 24 || Math.abs(car.offset - side * ASIDE) > TRUNK.half + 1 || car.y - car.road < TRUNK.high * 0.6) return;
  throwCar(car, TRUNK.throws, 0, null, BLAST);
  thrown.sneezes[i] = state.elapsed;
  sound('sneeze', car);
  if (car.isPlayer) thrown.feats++;
}

export function updateThrows(): void {
  if (!plan.hops?.length && !plan.sneezes?.length) return;
  for (const car of state.racers) {
    if (car.route || car.out || car.stun > 0) continue;
    plan.hops?.forEach(({ at, side }, row) => CAPS.forEach((_, i) => onCap(car, row, at, side, i)));
    plan.sneezes?.forEach(({ at, side }, i) => onTrunk(car, i, at, side));
  }
}
