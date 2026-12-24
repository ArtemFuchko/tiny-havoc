import type { Racer, Weapon } from './types';

export const LAPS = 4;

// One mutable race state shared by all systems.
export const state = {
  running: false,
  countdown: 0,
  elapsed: 0,
  player: null as Racer | null,
  racers: [] as Racer[],
  finishOrder: [] as Racer[],
  weapon: 'BLASTER' as Weapon,
  ammo: 0,
  boost: 100,
  damageFlash: 0,
  hits: 0, // rivals the player has hit in this race
};
