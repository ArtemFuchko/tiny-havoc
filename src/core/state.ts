import type { Bullet, Car, Particle, Pickup, Weapon } from './types';

// One mutable game state shared by all systems.
export const state = {
  w: 0,
  h: 0,
  running: false,
  score: 0,
  hp: 3,
  weapon: 'BLASTER' as Weapon,
  player: null as Car | null,
  enemies: [] as Car[],
  bullets: [] as Bullet[],
  pickups: [] as Pickup[],
  particles: [] as Particle[],
  spawn: 0,
  invuln: 0,
};
export type GameState = typeof state;
