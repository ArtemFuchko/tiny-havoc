import type { ActionId, SuperId } from '../vehicles/specs';

export interface AbilityInfo { title: string; hint: string }

/** Name and short explanation of every button, the pictures are in `skins/icons`. */
export const ABILITY_INFO: Record<ActionId | SuperId, AbilityInfo> = {
  turbo: { title: 'Turbo', hint: 'Two seconds of extra speed. No attack.' },
  plasma: { title: 'Plasma', hint: 'Very fast straight shot.' },
  spikes: { title: 'Spikes', hint: 'Three spikes straight ahead.' },
  tyre: { title: 'Fire tyre', hint: 'Bounces off the rails. Clean corners give free charges.' },
  heart: { title: 'Heart', hint: 'Finds the next car by itself.' },
  ball: { title: 'Cannonball', hint: 'Heavy straight shot, hard to miss.' },
  rocket: { title: 'Rocket', hint: 'Finds the next car by itself.' },
  mine: { title: 'Mine', hint: 'Drops behind and can stop a missile.' },
  oil: { title: 'Oil lake', hint: 'Covers half of the road behind you. Everyone who drives in spins.' },
  swap: { title: 'Swap', hint: 'Trade places with the car one position ahead, however far it is.' },
  harpoon: { title: 'Harpoon', hint: 'Slows the car ahead and drags you forward.' },
  carousel: { title: 'Carousel', hint: 'Fire tyres in all directions.' },
  hearts: { title: 'Heartbreak', hint: 'Left and right are swapped for the three nearest cars.' },
  broadside: { title: 'Broadside', hint: 'Seven cannonballs ahead and to both sides.' },
  airstrike: { title: 'Air strike', hint: 'Hits the leader wherever it is. Look for the red mark on the road.' },
  ram: { title: 'Ram', hint: 'Three seconds faster, unstoppable, throws everyone aside.' },
};
