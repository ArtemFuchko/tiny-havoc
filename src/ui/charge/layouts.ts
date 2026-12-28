import type { PropName, SetName } from '../../maps/kit';

// What stands around the screen when the super of a car is ready. The screen is 10 units high, the models come from art/props/super<car>.
/** How a part moves while the frame stands. `fly` leaves the edge again and again, `spark` is seen for a moment only. */
export type Life = 'still' | 'flame' | 'puff' | 'beat' | 'spin' | 'coin' | 'sway' | 'rattle' | 'spark' | 'fly';
type Range = readonly [from: number, to: number];
/** Parts along the edges: b bottom, t top, s both sides. */
export interface Row {
  thing: PropName | readonly PropName[];
  sides: string;
  gap: number; // from one to the next
  size: Range;
  deep: Range; // how far from the edge into the picture
  life: Life;
  even?: boolean; // side by side like planks, not thrown at random
  skip?: number; // free place for the corners
  z?: number; // nearer to the player than others
  up?: number; // on the sides it leans upwards like fire does, radians
  upright?: boolean; // it never lies on its side
}
export interface Corner { thing: PropName; x: number; y: number; size: Range; life: Life; z?: number; upright?: boolean } // sizes below and above
export interface Frame {
  set: SetName;
  comes: 'slam' | 'pop' | 'grow' | 'roll';
  light: readonly [string, string]; // behind the parts
  lamp: 'steady' | 'neon' | 'turn' | 'aim'; // how whatever shines by itself behaves
  burns?: true;
  rows: readonly Row[];
  corners: readonly Corner[];
}

export const FRAMES: Record<string, Frame> = {
  Speedster: {
    set: 'superspeedster', comes: 'grow', light: ['#ff3a10', '#ffb52a'], lamp: 'steady', burns: true,
    rows: [
      { thing: ['sp_flame_a', 'sp_flame_b'], sides: 'b', gap: 0.92, size: [0.62, 1.02], deep: [-0.15, 0], life: 'flame' },
      { thing: ['sp_flame_b', 'sp_flame_a'], sides: 's', gap: 0.98, size: [0.46, 0.8], deep: [-0.2, -0.05], life: 'flame', up: 0.75, skip: 0.9 },
      { thing: 'sp_flame_b', sides: 't', gap: 1.5, size: [0.3, 0.46], deep: [-0.2, -0.1], life: 'flame' },
      { thing: 'sp_pipe', sides: 'b', gap: 3.1, size: [0.62, 0.7], deep: [-0.28, -0.22], life: 'rattle', even: true, skip: 1, z: 1.4 },
      { thing: 'sp_ember', sides: 'bs', gap: 1.5, size: [0.6, 1.1], deep: [0.3, 0.7], life: 'fly', upright: true, z: 1.6 },
    ],
    corners: [{ thing: 'sp_flame_a', x: 0.5, y: 0.1, size: [1.35, 0.4], life: 'flame', upright: true }],
  },
  Tank: {
    set: 'supertank', comes: 'slam', light: ['#ff7a1c', '#ffc27a'], lamp: 'steady',
    rows: [
      { thing: 'tk_spike', sides: 'bst', gap: 1.32, size: [0.78, 0.98], deep: [-0.02, 0.06], life: 'rattle', even: true, skip: 1.9, z: -0.4 },
      { thing: 'tk_plate', sides: 'bst', gap: 2.05, size: [0.86, 0.94], deep: [-0.06, 0.04], life: 'rattle', even: true, skip: 1.7 },
    ],
    corners: [{ thing: 'tk_corner', x: 0, y: 0, size: [0.98, 0.86], life: 'rattle', z: 0.8 }],
  },
  Nightrider: {
    set: 'supernightrider', comes: 'slam', light: ['#7a1fff', '#ff5af0'], lamp: 'neon',
    rows: [
      { thing: 'nr_bar', sides: 'bst', gap: 2.3, size: [0.86, 0.86], deep: [0, 0], life: 'still', even: true, skip: 2 },
      { thing: ['nr_bolt_a', 'nr_bolt_b'], sides: 'bsstt', gap: 2.1, size: [0.7, 1.15], deep: [0.3, 0.5], life: 'spark', z: 1.2 },
    ],
    corners: [{ thing: 'nr_corner', x: 0, y: 0, size: [0.92, 0.82], life: 'still', z: 0.8 }],
  },
  Drifter: {
    set: 'superdrifter', comes: 'roll', light: ['#0fd0b4', '#b8fff2'], lamp: 'steady',
    rows: [
      { thing: ['dr_puff_a', 'dr_puff_b'], sides: 'b', gap: 1.15, size: [0.72, 1.02], deep: [-0.15, 0.12], life: 'puff' },
      { thing: ['dr_puff_b', 'dr_puff_a'], sides: 's', gap: 1.15, size: [0.55, 0.85], deep: [-0.2, 0.05], life: 'puff' },
      { thing: 'dr_puff_b', sides: 't', gap: 1.5, size: [0.42, 0.6], deep: [-0.2, -0.05], life: 'puff' },
      { thing: 'dr_puff_c', sides: 'bs', gap: 2.6, size: [0.7, 1.2], deep: [0.3, 0.6], life: 'fly', z: 1.6 },
    ],
    corners: [{ thing: 'dr_wheel', x: 0.95, y: 0.95, size: [1.08, 0.78], life: 'spin', z: 1.2 }],
  },
  Pirate: {
    set: 'superpirate', comes: 'slam', light: ['#ff9d12', '#ffe48a'], lamp: 'steady',
    rows: [
      { thing: 'pi_rail', sides: 'bst', gap: 2.32, size: [0.86, 0.86], deep: [0, 0], life: 'still', even: true, skip: 1.6 },
      { thing: 'pi_coin', sides: 'bbs', gap: 2.3, size: [0.62, 0.9], deep: [0.42, 0.6], life: 'coin', upright: true, z: 1.4, skip: 2.6 },
      { thing: 'pi_gem', sides: 'bs', gap: 5.2, size: [0.7, 0.95], deep: [0.42, 0.6], life: 'coin', upright: true, z: 1.5, skip: 3 },
    ],
    corners: [{ thing: 'pi_skull', x: 1.12, y: 1.12, size: [0.92, 0.8], life: 'sway', upright: true, z: 0.8 }, { thing: 'pi_heap', x: 0, y: 0, size: [0.95, 0.72], life: 'still', z: 2 }],
  },
  Cute: {
    set: 'supercute', comes: 'pop', light: ['#ff3fa0', '#ffc0e4'], lamp: 'steady',
    rows: [
      { thing: ['cu_heart_a', 'cu_heart_c', 'cu_heart_b'], sides: 'bst', gap: 1.02, size: [0.72, 1.05], deep: [0.12, 0.42], life: 'beat', upright: true, skip: 1.6 },
      { thing: ['cu_sweet', 'cu_star'], sides: 'bst', gap: 2.9, size: [0.58, 0.78], deep: [0.5, 0.8], life: 'beat', upright: true, z: 1.2, skip: 2.6 },
      { thing: ['cu_heart_b', 'cu_heart_a'], sides: 'bs', gap: 2.7, size: [0.35, 0.55], deep: [0.5, 0.8], life: 'fly', upright: true, z: 1.8 },
    ],
    corners: [{ thing: 'cu_corner', x: 0, y: 0, size: [0.98, 0.82], life: 'beat', z: 1 }],
  },
  Rebel: {
    set: 'superrebel', comes: 'slam', light: ['#ffae12', '#ff6a10'], lamp: 'turn',
    rows: [
      { thing: 're_lug', sides: 'bst', gap: 1.18, size: [0.72, 0.82], deep: [0.1, 0.16], life: 'rattle', even: true, skip: 1.8, z: -0.6 },
      { thing: 're_beam', sides: 'bst', gap: 2.3, size: [0.86, 0.86], deep: [0, 0], life: 'rattle', even: true, skip: 1.8 },
    ],
    corners: [{ thing: 're_corner', x: 0, y: 0, size: [0.95, 0.84], life: 'rattle', z: 0.8 }],
  },
  Military: {
    set: 'supermilitary', comes: 'grow', light: ['#4fbf1c', '#d8ff6a'], lamp: 'aim',
    rows: [
      { thing: ['mi_leaves_a', 'mi_leaves_b'], sides: 'bst', gap: 1.25, size: [0.62, 0.86], deep: [-0.2, -0.05], life: 'sway' },
      { thing: 'mi_bomb', sides: 'bs', gap: 3.2, size: [0.62, 0.7], deep: [0, 0.05], life: 'sway', even: true, skip: 2.8, z: 1 },
    ],
    corners: [{ thing: 'mi_corner', x: 0, y: 0, size: [0.92, 0.8], life: 'sway', z: 1.4 }],
  },
};
