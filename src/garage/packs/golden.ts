import { BL, BR, E, GO, K, OR, P, RD, S, ST, W, both, type Part } from '../pen';
import type { Drawn } from './index';

// Stickers that nobody can buy: one for every car that has caught the golden animal of a world, on a star in the colour of the car.
const CREAM = '#ffeaa8';
const MOUTH = '#8c1226';
const MASK = '#4a2716';
const GLASS = '#2fbf80';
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
/** The raccoon with his mask, laughing, and his striped tail beside him. */
const raccoon = (star: string): readonly Part[] => [
  [star, S(50, 51, 49, 38, 13)],
  [GO, 'M70 88Q96 90 95 62Q93 42 80 46Q72 52 77 66Q78 74 68 78Z'], [MASK, 'M76.5 62Q86 57 94.5 58L95 67Q86 66 77.5 71Z', 0], [MASK, 'M73 76Q82 78 88 84L81 87.5Q75 84 69 83Z', 0],
  [GO, 'M50 58Q72 60 72 78Q71 94 50 94Q29 94 28 78Q28 60 50 58Z'],
  ...both([GO, E(24, 17, 11, 12)], [MASK, E(24.5, 18, 6, 7), 0]),
  [GO, 'M50 12Q82 12 84 36L93 41L86 45L91 54Q76 62 50 62Q24 62 9 54L14 45L7 41L16 36Q18 12 50 12Z'],
  [CREAM, 'M50 34Q58 22 72 26Q82 34 84 46Q74 60 50 60Q26 60 16 46Q18 34 28 26Q42 22 50 34Z', 0],
  ...both([MASK, 'M44 35Q33 26 23 34Q16 41 18 47Q32 52 43 44Z', 0], [K, 'M26 43Q34 32 41 42L38.4 43.6Q34 37.6 28.6 44.4Z', 0]),
  [CREAM, E(50, 46, 11, 8), 0], [K, E(50, 41.5, 5, 3.6), 0],
  [MOUTH, 'M40 48Q50 52 60 48Q59 59 50 59.5Q41 59 40 48Z'], ...both([W, P(41.5, 49, 45.5, 50.4, 43.6, 53.4), 0]),
  [BR, 'M20 27Q50 13 80 27L79 20Q50 6 21 20Z'],
  ...both([ST, E(37, 15.5, 11.5, 10)], [GLASS, E(37, 15.5, 7.2, 6.1), 0], [W, 'M33.4 18L38 10.8L40.2 11.4L35.2 19.8Z', 0]),
  [BL, 'M24 59Q50 69 76 59L72 67Q61 71 51 87Q40 71 28 67Z'],
];
const DRAWN = { penguin: { id: 'gp', name: 'Golden penguin', draw: penguin }, raccoon: { id: 'gr', name: 'Golden raccoon', draw: raccoon } } as const;
export const goldenSticker = (car: string, animal: keyof typeof DRAWN): string => `${DRAWN[animal].id}_${car.toLowerCase()}`;
export const GOLDEN: readonly Drawn[] = (Object.keys(DRAWN) as (keyof typeof DRAWN)[]).flatMap((animal) => Object.entries(STARS).map(([car, star]) => [goldenSticker(car, animal), `${DRAWN[animal].name} of ${car}`, 4, DRAWN[animal].draw(star)] as const));
