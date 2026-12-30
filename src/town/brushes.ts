import type { Text } from '../i18n';
import type { Finish } from '../maps/ground';
import type { PropName } from '../maps/kit';
import type { TownId } from './plans';
import { WATER } from './soil';
import { townNow } from './which';

// What a player can draw on the ground of a plot, every town has brushes of its own. Pure data. A brush is bought once and draws as much as one likes, on all plots of its town.
interface Common { id: string; name: Text; price: number; paint: string } // paint: the colour of the line while it is drawn
/** A surface: its number in the cells, its picture from `art/ground` and the picture of the stones along its edge; `bare` ones have none, and neighbours put theirs there. */
export interface Soil extends Common { soil: number; picture: string; tile: number; edge?: string; bare?: boolean; wide: number; finish?: Finish }
/** A row: every link is one of these models, `step` metres from the next. */
export interface Row extends Common { kind: number; models: readonly PropName[]; step: number }
export type Brush = Soil | Row;

const SOILS: Record<TownId, readonly Soil[]> = {
  yard: [
    { id: 'slabs', name: 'Stone path', price: 50, paint: '#e8dcc4', soil: 1, picture: 'y_slabs', tile: 6, edge: 'y_curb', wide: 2 },
    { id: 'gravel', name: 'Gravel', price: 40, paint: '#d8b98a', soil: 2, picture: 'y_gravel', tile: 6, edge: 'y_curb', wide: 2 },
    { id: 'mown', name: 'Striped lawn', price: 60, paint: '#a5e04a', soil: 3, picture: 'y_mown', tile: 8, bare: true, wide: 4 },
    { id: 'plate', name: 'Metal floor', price: 120, paint: '#aab2c4', soil: 4, picture: 'y_plate', tile: 4, edge: 'y_hazard', wide: 4, finish: { roughness: 0.5, metalness: 0.4 } },
    { id: 'track', name: 'Race track', price: 160, paint: '#5a5866', soil: 5, picture: 'g_asphalt', tile: 12, edge: 'g_kerb', wide: 4 },
    { id: 'water', name: 'Water', price: 200, paint: '#3fb4f0', soil: WATER, picture: 'y_water', tile: 9, edge: 'y_bank', wide: 3 },
  ],
  winter: [
    { id: 'cobble', name: 'Cleared path', price: 50, paint: '#cdbfae', soil: 1, picture: 'n_cobble', tile: 6, edge: 'n_rim', wide: 2 },
    { id: 'packed', name: 'Trodden snow', price: 40, paint: '#c4d6f6', soil: 2, picture: 'n_packed', tile: 6, bare: true, wide: 2 },
    { id: 'deck', name: 'Wooden deck', price: 90, paint: '#d8964e', soil: 3, picture: 'n_deck', tile: 6, edge: 'n_beam', wide: 4 },
    { id: 'checker', name: 'Checkered floor', price: 140, paint: '#e8e4f0', soil: 4, picture: 'n_checker', tile: 4, edge: 'g_kerb', wide: 4, finish: { roughness: 0.4 } },
    { id: 'ice', name: 'Ice', price: 200, paint: '#6cc4ff', soil: WATER, picture: 'n_ice', tile: 9, edge: 'n_bank', wide: 3 },
  ],
  jungle: [
    { id: 'steps', name: 'Mossy path', price: 50, paint: '#e0c090', soil: 1, picture: 'j_steps', tile: 6, edge: 'j_rim', wide: 2 },
    { id: 'chips', name: 'Bark chips', price: 40, paint: '#b0703a', soil: 2, picture: 'j_chips', tile: 6, bare: true, wide: 2 },
    { id: 'canes', name: 'Bamboo floor', price: 90, paint: '#e8b84a', soil: 3, picture: 'j_canes', tile: 6, edge: 'j_rail', wide: 4 },
    { id: 'mosaic', name: 'Bright mosaic', price: 140, paint: '#3fb8c8', soil: 4, picture: 'j_mosaic', tile: 5, edge: 'j_rim', wide: 4, finish: { roughness: 0.45 } },
    { id: 'pond', name: 'Pond', price: 200, paint: '#35c4c0', soil: WATER, picture: 'j_pond', tile: 9, edge: 'j_rim', wide: 3 },
  ],
};
const ROWS: Record<TownId, readonly Row[]> = {
  yard: [
    { id: 'bloom', name: 'Flower hedge', price: 80, paint: '#4fb83a', kind: 0, models: ['k_bloom'], step: 1 },
    { id: 'halftyres', name: 'Tyre border', price: 90, paint: '#e04a3a', kind: 1, models: ['k_tyre_red', 'k_tyre_white'], step: 0.92 },
    { id: 'posts', name: 'Striped posts', price: 60, paint: '#f0e8e0', kind: 2, models: ['k_post'], step: 1.1 },
  ],
  winter: [
    { id: 'snowhedge', name: 'Snowy hedge', price: 80, paint: '#5fae5a', kind: 0, models: ['n_hedge'], step: 1 },
    { id: 'lowwall', name: 'Low wall', price: 90, paint: '#a8a0b4', kind: 1, models: ['n_wall_a', 'n_wall_b'], step: 1 },
    { id: 'icicles', name: 'Ice posts', price: 60, paint: '#a4e0ff', kind: 2, models: ['n_icepost'], step: 1.1 },
  ],
  jungle: [
    { id: 'hibiscus', name: 'Hibiscus hedge', price: 80, paint: '#ff6aa0', kind: 0, models: ['j_hedge'], step: 1 },
    { id: 'lowcanes', name: 'Low bamboo', price: 90, paint: '#e8b84a', kind: 1, models: ['j_fence'], step: 1 },
    { id: 'toadstools', name: 'Toadstools', price: 60, paint: '#e8362a', kind: 2, models: ['j_shroom'], step: 1.1 },
  ],
};
export const soils = (): readonly Soil[] => SOILS[townNow()];
export const rows = (): readonly Row[] => ROWS[townNow()];
export const brushes = (): readonly Brush[] => [...soils(), ...rows()];
export const isSoil = (brush: Brush): brush is Soil => 'soil' in brush;
export const finishOf = ({ finish }: Soil): Finish => ({ roughness: 0.9, relief: 0.9, ...finish });
