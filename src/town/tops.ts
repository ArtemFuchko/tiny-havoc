import type { Text } from '../i18n';
import type { PropName } from '../maps/kit';
import { GARAGE } from './places';

// The weapon of every car, large, for the roof of its garage. Hits open it, then it costs stars; `x` and `y` are its place on the roof, seen from the middle of the garage.
export interface Top { id: PropName; name: Text; x: number; y: number }
const TOPS: Record<string, Top> = {
  Tank: { id: 'top_tank', name: 'Giant mace', x: 1.4, y: 4 },
  Pirate: { id: 'top_pirate', name: 'Big cannon', x: 0.9, y: 3.95 },
  Nightrider: { id: 'top_nightrider', name: 'Plasma tower', x: 1.2, y: 4.1 },
  Cute: { id: 'top_cute', name: 'Winged heart', x: 2.3, y: 4.35 },
  Drifter: { id: 'top_drifter', name: 'Fire tyre', x: 2.1, y: 3.8 },
  Speedster: { id: 'top_speedster', name: 'Giant turbo', x: 1.4, y: 4.05 },
  Rebel: { id: 'top_rebel', name: 'Great harpoon', x: 1.2, y: 3.62 },
  Military: { id: 'top_military', name: 'Big rocket', x: 2.5, y: 4.35 },
};
export const topOf = (car: string): Top => TOPS[car] as Top;
/** Its place on the plot. */
export const topSpot = (car: string): { x: number; y: number; z: number } => ({ x: GARAGE.x + topOf(car).x, y: topOf(car).y, z: GARAGE.z });
