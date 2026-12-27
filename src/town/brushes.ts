import type { Text } from '../i18n';
import type { PropName } from '../maps/kit';
import { WATER } from './soil';

// What a player can draw on the ground of a plot. Pure data. A brush is bought once and draws as much as one likes, on all plots of its town.
interface Common { id: string; name: Text; price: number; paint: string } // paint: the colour of the line while it is drawn
/** A surface: its number in the cells, its picture from `art/ground` and the picture of the stones along its edge. */
export interface Soil extends Common { soil: number; picture: string; tile: number; edge?: string; wide: number }
/** A row: every link is one of these models, `step` metres from the next. */
export interface Row extends Common { kind: number; models: readonly PropName[]; step: number }
export type Brush = Soil | Row;

const SOILS: readonly Soil[] = [
  { id: 'slabs', name: 'Stone path', price: 50, paint: '#e8dcc4', soil: 1, picture: 'y_slabs', tile: 6, edge: 'y_curb', wide: 2 },
  { id: 'gravel', name: 'Gravel', price: 40, paint: '#d8b98a', soil: 2, picture: 'y_gravel', tile: 6, edge: 'y_curb', wide: 2 },
  { id: 'mown', name: 'Striped lawn', price: 60, paint: '#a5e04a', soil: 3, picture: 'y_mown', tile: 8, wide: 4 },
  { id: 'plate', name: 'Metal floor', price: 120, paint: '#aab2c4', soil: 4, picture: 'y_plate', tile: 4, edge: 'y_hazard', wide: 4 },
  { id: 'track', name: 'Race track', price: 160, paint: '#5a5866', soil: 5, picture: 'g_asphalt', tile: 12, edge: 'g_kerb', wide: 4 },
  { id: 'water', name: 'Water', price: 200, paint: '#3fb4f0', soil: WATER, picture: 'y_water', tile: 9, edge: 'y_bank', wide: 3 },
];
const ROWS: readonly Row[] = [
  { id: 'bloom', name: 'Flower hedge', price: 80, paint: '#4fb83a', kind: 0, models: ['k_bloom'], step: 1 },
  { id: 'halftyres', name: 'Tyre border', price: 90, paint: '#e04a3a', kind: 1, models: ['k_tyre_red', 'k_tyre_white'], step: 0.92 },
  { id: 'posts', name: 'Striped posts', price: 60, paint: '#f0e8e0', kind: 2, models: ['k_post'], step: 1.1 },
];
export const BRUSHES: readonly Brush[] = [...SOILS, ...ROWS];
export const soils = (): readonly Soil[] => SOILS;
export const rows = (): readonly Row[] => ROWS;
export const isSoil = (brush: Brush): brush is Soil => 'soil' in brush;
