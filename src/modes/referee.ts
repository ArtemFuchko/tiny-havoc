import { sound } from '../audio/sounds';
import { shakeCamera } from '../core/camera';
import { explode } from '../core/fx';
import { clamp } from '../core/math';
import { pace } from '../core/pace';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { above } from '../maps/stunts';
import { RACE } from '../maps/track';
import { MAX_CHARGES } from '../weapons/abilities';
import { FIRST_FUSE, FUSE, HUNT_LOAD, HUNT_LOAD_FAST, HUNT_TIME } from './modes';

// Decides who has arrived, in every mode by its own rules.
const LAP_OF_HONOUR = 3; // the player's car stays in the middle of the road, there the camera has room to go around it
const LOUD = 60; // metres at which the player's camera shakes

/** Behind the finish an autopilot drives every car on, so the late ones have somebody to race. */
function finish(car: Racer): void {
  car.finished = true;
  car.time = state.elapsed;
  car.detour = 0;
  car.confused = 0;
  if (car.isPlayer) car.lane = clamp(car.lane, -LAP_OF_HONOUR, LAP_OF_HONOUR);
  state.finishOrder.push(car);
}

/** The last car leaves the race with a bang. */
function blowUp(car: Racer): void {
  finish(car);
  Object.assign(car, { out: true, speed: 0, vx: 0, vz: 0 });
  for (const [dx, dz] of [[0, 0], [1.6, 1.1], [-1.5, 0.8]] as const) explode(above({ ...car, x: car.x + dx, z: car.z + dz }, 0.9), '#ff7a1f', 1.7);
  sound('explosion', car);
  const { player } = state;
  if (player && (car === player || Math.hypot(player.x - car.x, player.z - car.z) < LOUD)) shakeCamera(car === player ? 3 : 1.2);
}

function hunt(dt: number): void {
  const loads = pace.now > 1.4 ? HUNT_LOAD_FAST : HUNT_LOAD;
  for (const car of state.racers) {
    car.load += dt / loads[car.spec.action];
    if (car.load < 1) continue;
    car.load = 0;
    car.charges = Math.min(MAX_CHARGES, car.charges + 1);
  }
  if (state.elapsed >= HUNT_TIME) for (const car of standings()) finish(car);
}

function knockout(dt: number): void {
  const left = standings().filter((car) => !car.finished);
  if (left.length <= 1) {
    if (left[0]) finish(left[0]);
    return;
  }
  const before = Math.ceil(state.fuse);
  state.fuse -= dt;
  if (Math.ceil(state.fuse) < before && state.fuse > 0 && state.fuse < 3) sound('beep');
  if (state.fuse > 0) return;
  state.fuse = FUSE;
  blowUp(left[left.length - 1] as Racer);
}

export function startJudging(): void {
  state.fuse = FIRST_FUSE;
}

export function judge(dt: number): void {
  if (state.finishOrder.length === state.racers.length) return;
  if (state.mode === 'hunt') hunt(dt);
  else if (state.mode === 'knockout') knockout(dt);
  else for (const car of state.racers) if (!car.finished && car.progress >= RACE) finish(car);
}
