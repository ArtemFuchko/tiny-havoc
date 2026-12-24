import type { ActionId, SuperId } from '../vehicles/specs';

export interface AbilityInfo { title: string; hint: string; icon: string }

const ring = (r: number, w = 4): string => `M24 ${24 - r}a${r} ${r} 0 1 0 .01 0zM24 ${24 - r + w}a${r - w} ${r - w} 0 1 1-.01 0z`;
const star = 'M24 3l5 12 13-4-6 12 9 8-13 2 1 13-9-10-9 10 1-13-13-2 9-8-6-12 13 4z';

/** Name, short explanation and icon (path in a 48x48 box) of every button. */
export const ABILITY_INFO: Record<ActionId | SuperId, AbilityInfo> = {
  turbo: { title: 'Turbo', hint: 'Two seconds of extra speed. No attack.', icon: 'm24 6 17 16v9L24 16 7 31v-9zM24 21l17 16v8L24 30 7 45v-8z' },
  plasma: { title: 'Plasma', hint: 'Very fast straight shot.', icon: 'M4 20h22l-6-8 24 12-24 12 6-8H4z' },
  spikes: { title: 'Spikes', hint: 'Three spikes straight ahead.', icon: 'M8 44 13 6l5 38zM19 40l5-36 5 36zM30 44l5-38 5 38z' },
  tyre: { title: 'Fire tyre', hint: 'Bounces off the rails. Clean corners give free charges.', icon: `${ring(21, 9)}${ring(6, 3)}` },
  heart: { title: 'Heart', hint: 'Finds the next car by itself.', icon: 'M24 43C8 31 4 24 4 16A10 10 0 0 1 24 12 10 10 0 0 1 44 16c0 8-4 15-20 27z' },
  ball: { title: 'Cannonball', hint: 'Heavy straight shot, hard to miss.', icon: 'M24 9a16 16 0 1 0 .01 0zM17 17a8 8 0 0 1 5-3l1 4a5 5 0 0 0-3 2z' },
  rocket: { title: 'Rocket', hint: 'Finds the next car by itself.', icon: 'M41 6c-9 0-17 4-22 12l-8 1-5 7 8 1 7 7 1 8 7-5 1-8C38 24 42 16 41 6zM12 33c-3 1-5 5-5 9 4 0 8-2 9-5z' },
  mine: { title: 'Mine', hint: 'Drops behind and can stop a missile.', icon: 'M22 4h4v7a13 13 0 0 1 6 3l5-5 3 3-5 5a13 13 0 0 1 2 5h7v4h-7a13 13 0 0 1-2 5l5 5-3 3-5-5a13 13 0 0 1-6 3v7h-4v-7a13 13 0 0 1-6-3l-5 5-3-3 5-5a13 13 0 0 1-2-5H4v-4h7a13 13 0 0 1 2-5l-5-5 3-3 5 5a13 13 0 0 1 6-3z' },
  oil: { title: 'Oil lake', hint: 'Covers half of the road behind you. Everyone who drives in spins.', icon: 'M24 3c9 13 14 20 14 27a14 14 0 0 1-28 0c0-7 5-14 14-27zM16 30a8 8 0 0 0 8 9v-4a4 4 0 0 1-4-5z' },
  swap: { title: 'Swap', hint: 'Trade places with the car one position ahead, however far it is.', icon: 'M6 14h24V5l13 13-13 13v-9H6zM42 34v8H18v5L5 38l13-11v7z' },
  harpoon: { title: 'Harpoon', hint: 'Slows the car ahead and drags you forward.', icon: 'M44 4 40 22l-5-5-17 17 3 3-4 4-4-4-7 7-3-3 7-7-4-4 4-4 3 3 17-17-5-5z' },
  carousel: { title: 'Carousel', hint: 'Fire tyres in all directions.', icon: `${star}` },
  hearts: { title: 'Heartbreak', hint: 'Left and right are swapped for the three nearest cars.', icon: 'M22 44C8 33 4 25 4 16A10 10 0 0 1 22 11l-4 9 7 6-5 8zM26 44l0-9 5-10-7-6 3-8a10 10 0 0 1 17 5c0 9-4 17-18 28z' },
  broadside: { title: 'Broadside', hint: 'Seven cannonballs ahead and to both sides.', icon: 'M20 4l4-4 4 4v14h-8zM4 20h14v8H4l-4-4zM44 20l4 4-4 4H30v-8zM24 18a8 8 0 1 0 .01 0zM16 32h16v12H16z' },
  airstrike: { title: 'Air strike', hint: 'Hits the leader wherever it is. Look for the red mark on the road.', icon: `${ring(17)}M22 2h4v14h-4zM22 32h4v14h-4zM2 22h14v4H2zM32 22h14v4H32z` },
  ram: { title: 'Ram', hint: 'Three seconds faster, unstoppable, throws everyone aside.', icon: 'M4 8h9v32H4zM16 13h6v22h-6zM25 18h7v-9l14 15-14 15v-9h-7z' },
};

export const abilityIcon = (id: ActionId | SuperId): string => `<svg viewBox="0 0 48 48"><path fill-rule="evenodd" d="${ABILITY_INFO[id].icon}"/></svg>`;
