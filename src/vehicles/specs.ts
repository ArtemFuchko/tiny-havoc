import { pace } from '../core/pace';

// The roster. Pure data: the balance test uses it without any graphics.
/** What the ACTION button does; costs one charge. */
export type ActionId = 'turbo' | 'plasma' | 'spikes' | 'tyre' | 'heart' | 'ball' | 'rocket' | 'mine';
/** What the SUPER button does; the meter fills by itself. */
export type SuperId = 'oil' | 'swap' | 'harpoon' | 'carousel' | 'hearts' | 'broadside' | 'airstrike' | 'ram';

export interface CarSpec {
  name: string; // also the name of the model files in `assets/cars`
  speed: number; // top speed in KM/H as shown to the player
  fast: number; // the same for tracks with a pace of 1.9: fewer hits in a race, so armor is worth less there
  armor: number; // hits it takes to spin the car
  action: ActionId;
  super: SuperId;
  color: string; // factory paint, the same as in the art script of the car
  flame: string; // exhaust colour
  height: number; // metres, tags hang above it
}

const FIRE = '#ff8a1e';

export const SPECS: readonly CarSpec[] = [
  { name: 'Speedster', speed: 217.1, fast: 215.7, armor: 2, action: 'turbo', super: 'oil', color: '#d31a1c', flame: FIRE, height: 2.7 },
  { name: 'Tank', speed: 213.1, fast: 217.3, armor: 4, action: 'mine', super: 'ram', color: '#6f6064', flame: FIRE, height: 2.9 },
  { name: 'Nightrider', speed: 222.9, fast: 223.8, armor: 2, action: 'plasma', super: 'swap', color: '#60269a', flame: '#c04dff', height: 2.4 },
  { name: 'Drifter', speed: 224.7, fast: 225.4, armor: 2, action: 'tyre', super: 'carousel', color: '#e9e4ea', flame: '#ffb01e', height: 2.7 },
  { name: 'Pirate', speed: 224, fast: 223.6, armor: 3, action: 'ball', super: 'broadside', color: '#7a4a30', flame: FIRE, height: 4.1 },
  { name: 'Cute', speed: 221.2, fast: 219.6, armor: 2, action: 'heart', super: 'hearts', color: '#f9589f', flame: '#ff6ad0', height: 3.1 },
  { name: 'Rebel', speed: 224.3, fast: 224.5, armor: 2, action: 'spikes', super: 'harpoon', color: '#f0a70a', flame: FIRE, height: 3.2 },
  { name: 'Military', speed: 218.6, fast: 219.6, armor: 3, action: 'rocket', super: 'airstrike', color: '#6c7a36', flame: FIRE, height: 3.1 },
];

const FAST = 1.4;
/** Top speed of a car on a track with this pace, before the pace itself makes it faster. */
export const speedOf = ({ speed, fast }: CarSpec, now = pace.now): number => (now > FAST ? fast : speed);
