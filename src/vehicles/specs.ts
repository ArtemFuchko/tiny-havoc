import type { StickerId } from '../garage/stickers';

export type CarKind = 'muscle' | 'coupe' | 'super' | 'proto' | 'jeep';
export type Livery = 'speedster' | 'racer' | 'bandit' | 'tank' | 'nightrider' | 'drifter' | 'pirate' | 'cute' | 'rebel' | 'military';
export type Extra =
  | 'wing' | 'ducktail' | 'scoop' | 'roofLights' | 'roofScoop' | 'roofHatch' | 'chromeBumper' | 'splitter' | 'plough'
  | 'spikes' | 'bow' | 'fins' | 'cage' | 'grilleBars' | 'underglow' | 'sidePods' | 'spareWheel';

export interface CarSpec {
  name: string;
  color: string;
  accent: string;
  kind: CarKind;
  livery: Livery;
  extras: readonly Extra[];
  lights: string; // headlight colour
  flame: string; // exhaust colour
  lift: number; // ride height
  wing: string; // spoiler colour, 'body' follows the paint
  sticker: StickerId | null; // factory sticker for the hood and doors
}

const DARK = '#26262e';
const WARM = '#fff0b0';
const ICE = '#58dcff';
const FIRE = '#ff8a1e';

export const SPECS: readonly CarSpec[] = [
  { name: 'Speedster', color: '#dc1c17', accent: '#ffffff', kind: 'muscle', livery: 'speedster', extras: ['scoop', 'ducktail', 'chromeBumper'], lights: WARM, flame: FIRE, lift: 0, wing: DARK, sticker: null },
  { name: 'Racer', color: '#1257e6', accent: '#ffffff', kind: 'coupe', livery: 'racer', extras: ['scoop', 'wing', 'splitter'], lights: '#ffffff', flame: '#2fa4ff', lift: 0, wing: 'body', sticker: null },
  { name: 'Bandit', color: '#ffc107', accent: '#22201f', kind: 'muscle', livery: 'bandit', extras: ['scoop', 'wing', 'roofLights', 'splitter'], lights: WARM, flame: FIRE, lift: 0.04, wing: DARK, sticker: null },
  { name: 'Tank', color: '#6d9a22', accent: '#2c3420', kind: 'jeep', livery: 'tank', extras: ['cage', 'roofLights', 'grilleBars', 'spareWheel'], lights: WARM, flame: FIRE, lift: 0.34, wing: DARK, sticker: null },
  { name: 'Nightrider', color: '#6a1fd0', accent: '#25d5ff', kind: 'proto', livery: 'nightrider', extras: ['wing', 'underglow', 'sidePods'], lights: ICE, flame: '#c04dff', lift: 0, wing: DARK, sticker: null },
  { name: 'Drifter', color: '#efedf2', accent: '#ff7a10', kind: 'super', livery: 'drifter', extras: ['wing', 'roofScoop', 'splitter', 'sidePods'], lights: ICE, flame: '#ffb01e', lift: 0, wing: DARK, sticker: null },
  { name: 'Pirate', color: '#0c8f9c', accent: '#f4f2ea', kind: 'coupe', livery: 'pirate', extras: ['wing', 'spikes', 'plough'], lights: '#ffd06a', flame: '#22e0c8', lift: 0.1, wing: 'body', sticker: 'skull' },
  { name: 'Cute', color: '#f73fa2', accent: '#ffc4e4', kind: 'coupe', livery: 'cute', extras: ['ducktail', 'bow'], lights: WARM, flame: '#ff6ad0', lift: 0.02, wing: DARK, sticker: 'heart' },
  { name: 'Rebel', color: '#26242b', accent: '#ee2a1c', kind: 'super', livery: 'rebel', extras: ['wing', 'fins', 'spikes', 'splitter', 'sidePods'], lights: '#ff4a2e', flame: '#ff3a1c', lift: 0.02, wing: DARK, sticker: null },
  { name: 'Military', color: '#66703a', accent: '#f3efdf', kind: 'muscle', livery: 'military', extras: ['wing', 'roofHatch', 'grilleBars', 'plough'], lights: WARM, flame: FIRE, lift: 0.2, wing: 'body', sticker: 'star' },
];
