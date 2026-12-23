import { ctx } from '../core/canvas';
import { burst, drawFx, updateFx } from '../core/fx';
import { input } from '../core/input';
import { dist } from '../core/math';
import { state } from '../core/state';
import type { Car } from '../core/types';
import { spawnRivals, steerRivals } from '../ai/rivals';
import { drawArena } from '../maps/arena';
import { canBoost } from '../powerups/boost';
import { updateHud } from '../ui/hud';
import { createCar, drive } from '../vehicles/car';
import { drawCar } from '../vehicles/draw';
import { cullBullets, drawBullets, moveBullets, shoot } from '../weapons/bullets';
import { drawPickups, grabNearby, updatePickups } from '../weapons/pickups';

let onWipedOut: () => void = () => {};

export function resetRace(wipedOut: () => void): void {
  onWipedOut = wipedOut;
  Object.assign(state, {
    score: 0,
    hp: 3,
    weapon: 'BLASTER',
    player: createCar(state.w / 2, state.h / 2, '#e7b94e', -Math.PI / 2, 1.1),
    enemies: [],
    bullets: [],
    pickups: [],
    particles: [],
    spawn: 0,
    invuln: 0,
  });
  updateHud();
}

function hurt(p: Car, cooldown: number): void {
  if (!state.running || state.invuln > 0) return;
  state.hp--;
  state.invuln = cooldown;
  burst(p.x, p.y, '#e7b94e');
  updateHud();
  if (state.hp <= 0) onWipedOut();
}

export function updateRace(dt: number): void {
  const p = state.player;
  if (!p) return;
  drive(p, { turn: input.turn(), throttle: input.throttle(), boost: canBoost(input.boost()) }, dt, state.w, state.h);

  p.cd -= dt;
  if (input.fire() && p.cd <= 0) {
    shoot(p, p.a);
    p.cd = 0.24;
  }

  spawnRivals(dt);
  steerRivals(p, dt);
  for (const e of state.enemies) if (dist(e, p) < 23) hurt(p, 1.1);

  state.invuln -= dt;
  moveBullets(dt);
  for (const b of state.bullets) {
    if (b.enemy) {
      if (dist(b, p) < 13) hurt(p, 1);
      continue;
    }
    for (const e of state.enemies) {
      if (!e.dead && dist(b, e) < 15) {
        e.dead = true;
        state.score += 100;
        burst(e.x, e.y, e.color);
        b.life = 0;
        updateHud();
      }
    }
  }
  cullBullets();
  state.enemies = state.enemies.filter((e) => !e.dead);

  updateFx(dt);
  updatePickups(dt);
  if (input.takePickup() && grabNearby(p)) updateHud();
}

export function renderRace(): void {
  drawArena();
  drawPickups();
  drawBullets();
  for (const e of state.enemies) drawCar(e);
  if (state.player) {
    ctx.globalAlpha = state.invuln > 0 && Math.floor(performance.now() / 90) % 2 ? 0.35 : 1;
    drawCar(state.player);
    ctx.globalAlpha = 1;
  }
  drawFx();
  ctx.fillStyle = '#fff';
  ctx.font = '11px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('PICK UP GLOWING DROPS  ·  DESTROY RIVALS', state.w / 2, state.h - 22);
}
