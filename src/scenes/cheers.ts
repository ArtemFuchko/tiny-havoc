import { sound } from '../audio/sounds';
import { firework, trail } from '../core/fx';
import { state } from '../core/state';
import type { Racer } from '../core/types';
import { edgesAt } from '../maps/curls';
import { plan, pointAt } from '../maps/track';
import { thrown } from '../modes/hops';
import { strikes } from '../modes/skittles';

// Three fireworks beside the road ahead when the player has done a trick: a loop, a spiral, a leap over a torn bridge, the giant present, a strike, three mushrooms, a sneeze.
const COLORS = ['#ffcf3a', '#ff5a8a', '#5ad0ff', '#7dff8a', '#ff8a3a'];
const ROCKETS = [{ late: 0, ahead: 165, side: -1, high: 25 }, { late: 0.2, ahead: 205, side: 1, high: 32 }, { late: 0.42, ahead: 250, side: -1, high: 29 }];
const RISES = 0.28; // seconds from the ground to the top
const PAUSE = 3; // seconds between two cheers

interface Rocket { x: number; y: number; z: number; from: number; age: number; color: string }
let rockets: Rocket[] = [];
let route = 0;
let before = 0;
const feats = (): number => strikes + thrown.feats;
let seen = feats();
let quiet = 0;

export function clearCheers(): void {
  [rockets, route, before, seen, quiet] = [[], 0, 0, feats(), 0];
}

/** Has the player just come out of a trick? */
function trick(player: Racer): boolean {
  const [was, last] = [route, before];
  [route, before] = [player.route, player.progress];
  if (feats() !== seen) return ((seen = feats()), true);
  if (player.stun > 0) return false;
  const way = was && !player.route ? plan.shortcuts[was - 1] : undefined;
  if (way) return way.kind === 'loop' || way.kind === 'spiral' || !!way.gap;
  return plan.jumps.some(({ at, gap, gift }) => gift && last < at + gap && player.progress >= at + gap && Math.abs(player.offset) < 10);
}

function launch(player: Racer): void {
  const first = Math.floor(Math.random() * COLORS.length);
  rockets.push(...ROCKETS.map(({ late, ahead, side, high }, i): Rocket => {
    const metres = player.progress + ahead;
    const p = pointAt(metres);
    const [low, right] = edgesAt(metres);
    const offset = side > 0 ? right + 15 : low - 15;
    return { x: p.x - p.tz * offset, y: p.y + high, z: p.z + p.tx * offset, from: p.y + 2, age: -late, color: COLORS[(first + i) % COLORS.length] as string };
  }));
}

export function cheer(player: Racer, dt: number): void {
  quiet -= dt;
  if (trick(player) && quiet <= 0 && !player.finished && state.running) {
    quiet = PAUSE;
    launch(player);
  }
  rockets = rockets.filter((rocket) => {
    const { x, y, z, from, color } = rocket;
    if (rocket.age <= 0 && rocket.age + dt > 0) sound('firework');
    rocket.age += dt;
    if (rocket.age < 0) return true;
    if (rocket.age < RISES) trail({ x, y: from + (y - from) * (rocket.age / RISES) ** 0.6, z }, '#ffe9a0', 3);
    else firework(rocket, color, 1.6);
    return rocket.age < RISES;
  });
}
