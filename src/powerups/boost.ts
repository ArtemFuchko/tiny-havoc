import { state } from '../core/state';

const DRAIN = 32; // percent per second
const REFILL = 10;

/** Spends or refills the boost bar; returns whether the boost is really on. */
export function updateBoost(wanted: boolean, dt: number): boolean {
  const active = wanted && state.boost > 0;
  state.boost = active ? Math.max(0, state.boost - DRAIN * dt) : Math.min(100, state.boost + REFILL * dt);
  return active;
}
