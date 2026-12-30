import type { Material } from 'three';
import type { WorldId } from '../career/worlds';
import type { Mood } from '../core/renderer';
import { ground } from '../maps/ground';
import type { PropName, SetName } from '../maps/kit';
import type { Heaven } from '../maps/open/heaven';
import type { Cast } from '../vehicles/metals';

// How the hall of every world looks: under the open sky, everything around the statues is darker than they are.
export interface Look {
  air: Mood;
  mirror: string; // the strip on the right that metal sees
  sky: Omit<Heaven, 'ranges'>;
  plaza: () => Material;
  tile: number;
  land: () => Material;
  landTile: number;
  rim: () => Material; // stones around the plaza
  plinth: PropName;
  riser: PropName;
  raw: Cast; // the figure of a car that has no statue yet
  motes: { kind: 'fall' | 'rise' | 'roam'; color: string; size: number };
  sets: readonly SetName[];
  /** Woods behind the plaza: what, how many, how large. */
  wood: readonly (readonly [what: PropName, many: number, from: number, to: number])[];
  /** Things with a place of their own. */
  things: readonly (readonly [what: PropName, x: number, z: number, size: number, turn: number])[];
}
export const LOOKS: Record<WorldId, Look> = {
  winter: {
    air: { haze: '#1b2f6e', near: 34, far: 92, sky: '#cfe2ff', ground: '#6a5a8c', ambient: 1.1, sun: '#ffe2b0', power: 2.6 },
    mirror: '#bfe0ff', sky: { colors: [[0, '#0a1440'], [0.7, '#16295c'], [1, '#1b2f6e']], stars: 900, moon: { turn: 0.53, height: 0.41, color: '#f4f8ff', size: 26 } },
    plaza: () => ground('n_ice', { roughness: 0.3, relief: 0.5, shine: 0.5, color: '#4f6cc4' }), tile: 9,
    land: () => ground('w_snow', { roughness: 0.95, relief: 0.9, color: '#8c9fe0' }), landTile: 14,
    rim: () => ground('n_bank', { roughness: 0.9, relief: 0.9, color: '#b4c2f4' }),
    plinth: 'hw_plinth', riser: 'hw_riser', raw: 'snow', motes: { kind: 'fall', color: '#ffffff', size: 0.2 },
    sets: ['winter', 'xmas', 'bowling'],
    wood: [['fir', 34, 1.5, 2.6]],
    things: [['xtree', -12.6, -5.2, 1.15, 40], ['xtree', -12.6, 5.2, 1.2, 0], ['xlamp', 1.4, 11.2, 0.95, 0], ['xlamp', 1.6, -10.4, 0.95, 90], ['xlamp', -9.6, 4.6, 0.95, 0], ['xlamp', -9.6, -4.6, 0.95, 0],
      ['gift_red', -11.2, -7.4, 0.8, 20], ['gift_blue', -11.4, 7.6, 0.85, -30], ['gift_violet', -10.9, 3.4, 0.7, 60]],
  },
  yard: {
    air: { haze: '#4c4462', near: 36, far: 110, sky: '#e6dcff', ground: '#5a4a58', ambient: 1.15, sun: '#ffdca4', power: 2.8 },
    mirror: '#ff9a4a', sky: { colors: [[0, '#1a2650'], [0.6, '#34386a'], [0.82, '#7c4a6c'], [0.94, '#d8705a'], [1, '#ffb066']], clouds: 30, cloud: ['#6c4470', '#e8866a'] },
    plaza: () => ground('y_plate', { roughness: 0.6, metalness: 0.2, relief: 1, color: '#8f90b4' }), tile: 5,
    land: () => ground('y_earth', { roughness: 0.95, relief: 0.9, color: '#8c86a4' }), landTile: 9,
    rim: () => ground('y_curb', { roughness: 0.8, relief: 0.9, color: '#d0c8d0' }),
    plinth: 'hy_plinth', riser: 'hy_riser', raw: 'cement', motes: { kind: 'rise', color: '#ffb04a', size: 0.13 },
    sets: ['yardbig', 'yardjunk', 'yardtruck'],
    wood: [['tyreheap', 9, 1, 1.4], ['yardblock', 8, 1.2, 1.7], ['woodcrates', 7, 1.1, 1.5]],
    things: [['workshop', -16.5, 6.5, 1.5, 0], ['lookout', -15, -5.4, 1.35, 20], ['oldtruck', -11.4, 15.6, 1.35, -28], ['bigpipe', -18, -14, 1.5, 30]],
  },
  jungle: {
    air: { haze: '#123f38', near: 32, far: 84, sky: '#e6ffd0', ground: '#4a6a3c', ambient: 1.1, sun: '#fff0b0', power: 2.7 },
    mirror: '#9dffc0', sky: { colors: [[0, '#0b2a28'], [0.8, '#1f5a48'], [0.94, '#1a5044'], [1, '#123f38']] },
    plaza: () => ground('j_mosaic', { roughness: 0.5, relief: 0.8, color: '#5c7f86' }), tile: 7,
    land: () => ground('j_leafy', { roughness: 0.95, relief: 0.8, color: '#8aa878' }), landTile: 11,
    rim: () => ground('j_rim', { roughness: 0.9, relief: 0.9, color: '#b0c0a8' }),
    plinth: 'hj_plinth', riser: 'hj_riser', raw: 'moss', motes: { kind: 'roam', color: '#e6ff7a', size: 0.17 },
    sets: ['junglegreen', 'junglebeasts', 'junglegarden'],
    wood: [['jungletree', 24, 1.4, 2.1], ['palm', 12, 1.6, 2.2], ['giantfern', 12, 1.6, 2.6], ['bananas', 8, 1.6, 2.2]],
    things: [['idol', -11.6, 4.9, 1.7, 0], ['idol', -11.6, -4.9, 1.7, 0], ['j_torch', 1.4, 11.2, 1.1, 0], ['j_torch', 1.6, -10.4, 1.1, 0], ['j_torch', -9.6, 4.6, 1.1, 0], ['j_torch', -9.6, -4.6, 1.1, 0]],
  },
};
