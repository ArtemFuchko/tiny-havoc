import { ctx } from '../core/canvas';
import { dist, pick, rand } from '../core/math';
import { state } from '../core/state';
import type { Car, PickupKind } from '../core/types';

const KINDS: readonly PickupKind[] = ['ROCKET', 'MINE', 'OIL'];
const COLORS: Record<PickupKind, string> = { ROCKET: '#d85b47', MINE: '#333b40', OIL: '#252a2b' };

export function updatePickups(dt: number): void {
  for (const q of state.pickups) q.life -= dt;
  state.pickups = state.pickups.filter((q) => q.life > 0);
  if (Math.random() < dt * 0.13 && state.pickups.length < 3) {
    state.pickups.push({ x: rand(45, state.w - 45), y: rand(70, state.h - 45), kind: pick(KINDS), life: 9 });
  }
}

/** Swap to the nearest drop within reach. Returns true if a weapon was taken. */
export function grabNearby(p: Car): boolean {
  const i = state.pickups.findIndex((q) => dist(q, p) < 42);
  const got = state.pickups[i];
  if (!got) return false;
  state.weapon = got.kind;
  state.pickups.splice(i, 1);
  return true;
}

export function drawPickups(): void {
  for (const p of state.pickups) {
    ctx.fillStyle = COLORS[p.kind];
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12 + Math.sin(performance.now() / 140) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 8px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(p.kind.charAt(0), p.x, p.y + 3);
  }
}
