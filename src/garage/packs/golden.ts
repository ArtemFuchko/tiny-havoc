import { BL, E, GO, K, OR, P, RD, S, W, both, type Part } from '../pen';
import type { Drawn } from './index';

// Stickers that nobody can buy: one for every car that has caught the golden penguin of the winter world, on a star in the colour of the car.
const STARS: Readonly<Record<string, string>> = { Speedster: '#e0261e', Tank: '#8a5a3a', Nightrider: '#6a1fd0', Drifter: '#1fb8b0', Pirate: '#26407f', Cute: '#f73fa2', Rebel: '#fff2d0', Military: '#5f7d2c' };
const penguin = (star: string): readonly Part[] => [
  [star, S(50, 51, 49, 38, 13)],
  ...both([OR, E(39, 91, 9, 4.6)], [GO, 'M27 47Q8 54 9 76Q22 75 31 63Z']),
  [GO, 'M44 24L39 9L49 17L55 6L57 24Z'],
  [GO, 'M50 18Q72 18 72 40Q80 54 78 68Q74 92 50 92Q26 92 22 68Q20 54 28 40Q28 18 50 18Z'],
  [W, E(50, 71, 19, 18), 0],
  ...both([W, E(40, 36, 10.5, 11.5), 0], [K, E(42, 36, 4.2, 5.4), 0], [W, E(43.4, 34, 1.5), 0]),
  [OR, P(43, 42, 57, 42, 50, 51)],
  [RD, 'M59 60L74 80L63 85L52 64Z'], [RD, 'M26 50Q50 61 74 50L76 60Q50 73 24 60Z'],
  [BL, E(55, 63.5, 4), 0],
];
export const goldenSticker = (car: string): string => `gp_${car.toLowerCase()}`;
export const GOLDEN: readonly Drawn[] = Object.entries(STARS).map(([car, star]) => [goldenSticker(car), `Golden penguin of ${car}`, 4, penguin(star)] as const);
