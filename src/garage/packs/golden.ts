import { BL, BR, E, GO, K, OR, RD, S, ST, W, both, type Part } from '../pen';
import type { Drawn } from './index';

// Stickers that nobody can buy: one for every car that has caught the golden penguin of the winter world, on a star in the colour of the car.
const CREAM = '#ffeaa8';
const MOUTH = '#8c1226';
const STARS: Readonly<Record<string, string>> = { Speedster: '#e0261e', Tank: '#8a5a3a', Nightrider: '#6a1fd0', Drifter: '#1fb8b0', Pirate: '#26407f', Cute: '#f73fa2', Rebel: '#fff2d0', Military: '#5f7d2c' };
/** He laughs, with goggles on his forehead and a scarf that flies to the side. */
const penguin = (star: string): readonly Part[] => [
  [star, S(50, 51, 49, 38, 13)],
  [RD, 'M70 57L96 49L91 58L98 66L70 68Z'],
  ...both([OR, E(37, 92, 11, 5)], [GO, 'M27 60Q10 68 9 88Q23 86 31 74Z']),
  [GO, 'M50 58Q74 58 75 76Q74 93 50 93Q26 93 25 76Q26 58 50 58Z'],
  [CREAM, E(50, 79, 17, 13.5), 0],
  [GO, 'M50 10Q78 10 78 38Q78 62 50 62Q22 62 22 38Q22 10 50 10Z'],
  [CREAM, 'M50 32Q56 24 65 26Q74 30 73 43Q70 59 50 59Q30 59 27 43Q26 30 35 26Q44 24 50 32Z', 0],
  ...both([K, 'M31 42Q37 32 43 42L40.5 43.4Q37 37.4 33.4 43.4Z', 0]),
  [OR, 'M41 45Q50 39 59 45Q56 57 50 58Q44 57 41 45Z'], [MOUTH, 'M45 49.5Q50 47.5 55 49.5Q53 55 50 55Q47 55 45 49.5Z', 0],
  [BR, 'M22 27Q50 13 78 27L77 20Q50 6 23 20Z'],
  ...both([ST, E(36, 15.5, 12, 10.5)], [BL, E(36, 15.5, 7.6, 6.4), 0], [W, 'M32 18L37 10.5L39.5 11L34 20Z', 0]),
  [RD, 'M25 57Q50 69 75 57L77 66Q50 79 23 66Z'], [RD, 'M58 65L68 65L70 84L58 85Z'],
];
export const goldenSticker = (car: string): string => `gp_${car.toLowerCase()}`;
export const GOLDEN: readonly Drawn[] = Object.entries(STARS).map(([car, star]) => [goldenSticker(car), `Golden penguin of ${car}`, 4, penguin(star)] as const);
