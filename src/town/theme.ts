import type { Material } from 'three';
import type { Mood } from '../core/renderer';
import { ground } from '../maps/ground';
import type { TownId } from './plans';
import { townNow } from './which';

// What the towns are made of: light, sky and the pictures of their ground.
export interface Theme {
  air: Mood;
  land: () => Material; // meadows
  plot: () => Material; // the land of the plots looks a little different, so the town is a patchwork from above
  landTile: number;
  water: () => Material;
  bank: () => Material; // the stones along it
  asphalt: () => Material;
  kerb: () => Material;
  square: () => Material;
  squareTile: number;
  shade: readonly [color: string, strong: number]; // soft ground under everything that stands on a plot
  rink?: { dx: number; dz: number; round: number }; // on the square
}
const THEMES: Record<TownId, Theme> = {
  yard: {
    air: { haze: '#bfe2f2', near: 260, far: 620, sky: '#eef6ff', ground: '#a9b56c', ambient: 1.75, sun: '#ffedc8', power: 3 },
    land: () => ground('y_grass', { roughness: 0.95, relief: 0.8, color: '#e2ecd6' }), plot: () => ground('y_grass', { roughness: 0.95, relief: 0.8, color: '#fbf6c8' }), landTile: 9,
    water: () => ground('y_water', { roughness: 0.16, relief: 0.5, shine: 0.9 }), bank: () => ground('y_bank', { roughness: 0.85, relief: 0.9 }),
    asphalt: () => ground('g_asphalt', { roughness: 0.95, relief: 0.6, color: '#dcd8e2' }), kerb: () => ground('g_kerb', { roughness: 0.6, relief: 0.8 }),
    square: () => ground('y_paving', { roughness: 0.85, relief: 0.9 }), squareTile: 4, shade: ['#0e1410', 0.62],
  },
  winter: {
    air: { haze: '#a99be6', near: 240, far: 640, sky: '#e2e0ff', ground: '#a9a4e0', ambient: 1.7, sun: '#ffcfa8', power: 2.35 },
    land: () => ground('w_snow', { roughness: 0.95, relief: 0.9, color: '#e8ecff' }), plot: () => ground('w_snow', { roughness: 0.95, relief: 0.9, color: '#fbf6ff' }), landTile: 14,
    water: () => ground('n_ice', { roughness: 0.12, relief: 0.4, shine: 0.9 }), bank: () => ground('n_bank', { roughness: 0.9, relief: 0.9 }),
    asphalt: () => ground('g_asphalt', { roughness: 0.8, relief: 0.6, color: '#e6e0f6' }), kerb: () => ground('g_kerb', { roughness: 0.6, relief: 0.8, color: '#f0ecff' }),
    square: () => ground('n_cobble', { roughness: 0.85, relief: 0.9 }), squareTile: 6, shade: ['#4b4a8c', 0.5], rink: { dx: 5.4, dz: 5.4, round: 5 },
  },
  jungle: {
    air: { haze: '#c4ecd8', near: 230, far: 600, sky: '#f0fbea', ground: '#7fae5a', ambient: 1.7, sun: '#ffe9b8', power: 3 },
    land: () => ground('j_leafy', { roughness: 0.95, relief: 0.8, color: '#cfe0b8' }), plot: () => ground('j_leafy', { roughness: 0.95, relief: 0.8, color: '#f6ffc4' }), landTile: 20,
    water: () => ground('j_pond', { roughness: 0.14, relief: 0.5, shine: 0.9 }), bank: () => ground('j_rim', { roughness: 0.9, relief: 0.9 }),
    asphalt: () => ground('j_road', { roughness: 0.6, relief: 1 }), kerb: () => ground('j_rim', { roughness: 0.9, relief: 0.9 }),
    square: () => ground('j_mosaic', { roughness: 0.5, relief: 0.8 }), squareTile: 5, shade: ['#0c1a10', 0.62],
  },
};
export const theme = (): Theme => THEMES[townNow()];
