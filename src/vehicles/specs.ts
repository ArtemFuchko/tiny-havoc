export type CarKind = 'sport' | 'muscle' | 'heavy' | 'rally' | 'buggy' | 'compact';
export type Livery = 'stripes' | 'number' | 'hood' | 'panels' | 'neon' | 'slash' | 'skull' | 'hearts' | 'flames' | 'camo';
export type Extra =
  | 'wing' | 'bigWing' | 'ducktail' | 'blower' | 'bullbar' | 'roofRack' | 'lightBar' | 'spareWheel'
  | 'underglow' | 'rallyLights' | 'flag' | 'rollBars' | 'ears' | 'ram' | 'antenna' | 'jerryCans' | 'turret';

export interface CarSpec {
  name: string;
  color: string;
  accent: string;
  kind: CarKind;
  livery: Livery;
  extras: readonly Extra[];
}

export const SPECS: readonly CarSpec[] = [
  { name: 'Speedster', color: '#e0281f', accent: '#ffffff', kind: 'sport', livery: 'stripes', extras: ['wing'] },
  { name: 'Racer', color: '#1260e0', accent: '#f4f6fa', kind: 'sport', livery: 'number', extras: ['bigWing'] },
  { name: 'Bandit', color: '#f2ab12', accent: '#1c1c1e', kind: 'muscle', livery: 'hood', extras: ['blower', 'ducktail'] },
  { name: 'Tank', color: '#4f8a34', accent: '#23301f', kind: 'heavy', livery: 'panels', extras: ['bullbar', 'roofRack', 'lightBar', 'spareWheel'] },
  { name: 'Nightrider', color: '#5a23a0', accent: '#21e0f2', kind: 'sport', livery: 'neon', extras: ['bigWing', 'underglow'] },
  { name: 'Drifter', color: '#f1f0ea', accent: '#f2641c', kind: 'rally', livery: 'slash', extras: ['bigWing', 'rallyLights'] },
  { name: 'Pirate', color: '#0797aa', accent: '#f0c24c', kind: 'buggy', livery: 'skull', extras: ['rollBars', 'flag', 'bullbar', 'spareWheel'] },
  { name: 'Cute', color: '#f071b2', accent: '#fff2f9', kind: 'compact', livery: 'hearts', extras: ['ears'] },
  { name: 'Rebel', color: '#272c35', accent: '#ff4a1c', kind: 'muscle', livery: 'flames', extras: ['ram', 'blower', 'ducktail'] },
  { name: 'Military', color: '#6d7a3e', accent: '#d9cda2', kind: 'heavy', livery: 'camo', extras: ['bullbar', 'turret', 'antenna', 'jerryCans'] },
];
