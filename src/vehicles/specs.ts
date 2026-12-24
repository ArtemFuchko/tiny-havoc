import type { StickerId } from '../garage/stickers';

export type CarKind = 'muscle' | 'coupe' | 'super' | 'proto' | 'jeep';
export type Livery = 'speedster' | 'tank' | 'nightrider' | 'drifter' | 'pirate' | 'cute' | 'rebel' | 'military';
export type Extra =
  | 'wing' | 'ducktail' | 'scoop' | 'roofLights' | 'chromeBumper' | 'splitter' | 'plough'
  | 'spikes' | 'bow' | 'fins' | 'cage' | 'grilleBars' | 'underglow' | 'sidePods' | 'spareWheel';

/** Weapons mounted on the body. */
export type Gear = 'turbine' | 'plasmaGun' | 'harpoon' | 'tyreRack' | 'heartGun' | 'cannons' | 'rocketPods' | 'ram';

/** What the ACTION button does; costs one charge. */
export type ActionId = 'turbo' | 'plasma' | 'spikes' | 'tyre' | 'heart' | 'ball' | 'rocket' | 'mine';
/** What the SUPER button does; the meter fills by itself. */
export type SuperId = 'oil' | 'swap' | 'harpoon' | 'carousel' | 'hearts' | 'broadside' | 'airstrike' | 'ram';

export interface CarSpec {
  name: string;
  speed: number; // top speed in KM/H as shown to the player
  armor: number; // hits it takes to spin the car
  action: ActionId;
  super: SuperId;
  color: string;
  accent: string;
  kind: CarKind;
  livery: Livery;
  gear: Gear;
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
  { name: 'Speedster', speed: 228, armor: 1, action: 'turbo', super: 'oil', color: '#dc1c17', accent: '#ffffff', kind: 'muscle', livery: 'speedster', gear: 'turbine', extras: ['scoop', 'chromeBumper'], lights: WARM, flame: FIRE, lift: 0, wing: DARK, sticker: null },
  { name: 'Tank', speed: 214, armor: 4, action: 'mine', super: 'ram', color: '#6d9a22', accent: '#2c3420', kind: 'jeep', livery: 'tank', gear: 'ram', extras: ['cage', 'roofLights', 'spareWheel'], lights: WARM, flame: FIRE, lift: 0.34, wing: DARK, sticker: null },
  { name: 'Nightrider', speed: 214, armor: 2, action: 'plasma', super: 'swap', color: '#6a1fd0', accent: '#25d5ff', kind: 'proto', livery: 'nightrider', gear: 'plasmaGun', extras: ['wing', 'underglow', 'sidePods'], lights: ICE, flame: '#c04dff', lift: 0, wing: DARK, sticker: null },
  { name: 'Drifter', speed: 219, armor: 2, action: 'tyre', super: 'carousel', color: '#efedf2', accent: '#ff7a10', kind: 'super', livery: 'drifter', gear: 'tyreRack', extras: ['wing', 'splitter', 'sidePods'], lights: ICE, flame: '#ffb01e', lift: 0, wing: DARK, sticker: null },
  { name: 'Pirate', speed: 222, armor: 3, action: 'ball', super: 'broadside', color: '#0c8f9c', accent: '#f4f2ea', kind: 'coupe', livery: 'pirate', gear: 'cannons', extras: ['wing', 'plough'], lights: '#ffd06a', flame: '#22e0c8', lift: 0.1, wing: 'body', sticker: 'skull' },
  { name: 'Cute', speed: 222, armor: 2, action: 'heart', super: 'hearts', color: '#f73fa2', accent: '#ffc4e4', kind: 'coupe', livery: 'cute', gear: 'heartGun', extras: ['ducktail', 'bow'], lights: WARM, flame: '#ff6ad0', lift: 0.02, wing: DARK, sticker: 'heart' },
  { name: 'Rebel', speed: 221, armor: 2, action: 'spikes', super: 'harpoon', color: '#26242b', accent: '#ee2a1c', kind: 'super', livery: 'rebel', gear: 'harpoon', extras: ['wing', 'fins', 'spikes', 'splitter', 'sidePods'], lights: '#ff4a2e', flame: '#ff3a1c', lift: 0.02, wing: DARK, sticker: null },
  { name: 'Military', speed: 221, armor: 3, action: 'rocket', super: 'airstrike', color: '#66703a', accent: '#f3efdf', kind: 'muscle', livery: 'military', gear: 'rocketPods', extras: ['wing', 'grilleBars', 'plough'], lights: WARM, flame: FIRE, lift: 0.2, wing: 'body', sticker: 'star' },
];
