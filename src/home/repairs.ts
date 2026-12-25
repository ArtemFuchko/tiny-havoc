import { coins, payCoins } from '../garage/profile';
import { career, saveCareer } from '../career/store';

// The player's own garage: an old one that is put right corner by corner, for stars. Pure data, nothing here changes a race.
export type RepairId = 'junk' | 'roof' | 'floor' | 'walls' | 'lamps' | 'bench' | 'gate' | 'sofa' | 'stage' | 'shelf' | 'sign' | 'tank';
/** `at` is what the camera looks at and where the price hangs: metres from the car, y up. */
export interface Repair { id: RepairId; name: string; text: string; price: number; at: readonly [x: number, y: number, z: number] }

export const REPAIRS: readonly Repair[] = [
  { id: 'junk', name: 'Throw out the junk', text: 'Nobody needs a bald tyre.', price: 60, at: [-6.6, 1.4, -7.6] },
  { id: 'roof', name: 'Fix the roof', text: 'It drips. Coloured lights would look better.', price: 90, at: [3.6, 2.2, -6.8] },
  { id: 'floor', name: 'New floor', text: 'Tiles instead of cracks and oil.', price: 120, at: [4.6, 0, 3.4] },
  { id: 'walls', name: 'Paint the walls', text: 'Fresh paint and a window with a view.', price: 160, at: [-8.6, 4.2, 7.7] },
  { id: 'lamps', name: 'New lamps', text: 'Let there be light.', price: 200, at: [-4, 5.8, 3.4] },
  { id: 'bench', name: 'Workbench', text: 'A place for every wrench.', price: 250, at: [-8, 1.8, 3.2] },
  { id: 'gate', name: 'New gate', text: 'Red, with a white stripe.', price: 300, at: [9, 2.6, -9.6] },
  { id: 'sofa', name: 'Sofa corner', text: 'A sofa, a rug and popcorn.', price: 360, at: [-2.6, 1.3, -8] },
  { id: 'stage', name: 'Turning stage', text: 'Shows your car from every side.', price: 420, at: [0, 0.6, 0] },
  { id: 'shelf', name: 'Trophy shelf', text: 'For all the cups to come.', price: 500, at: [3.5, 3.2, -9.4] },
  { id: 'sign', name: 'Neon sign', text: 'The whole street will know.', price: 600, at: [-3.3, 4.4, -9.6] },
  { id: 'tank', name: 'Aquarium', text: 'The first fish moves in at once.', price: 800, at: [-8, 2.6, -3.4] },
];
const CHOICE = 3; // so many repairs can be chosen at a time
const BOX_EVERY = 4; // repairs bring a surprise box

export type FishId = 'orange' | 'blue' | 'green' | 'pink' | 'purple';
export interface Fish { id: FishId; name: string; price: number }
export const FISH: readonly Fish[] = [
  { id: 'orange', name: 'Captain Bubbles', price: 0 },
  { id: 'blue', name: 'Blue Turbo', price: 300 },
  { id: 'green', name: 'Pickle', price: 450 },
  { id: 'pink', name: 'Bubblegum', price: 650 },
  { id: 'purple', name: 'Plum', price: 900 },
];
export const FEED_COINS = 20;

interface Home { fixed: RepairId[]; fish: FishId[]; fed: string }
const KEY = 'tiny-havoc-home';
function load(): Home {
  const fresh: Home = { fixed: [], fish: [], fed: '' };
  try {
    return { ...fresh, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Home>) };
  } catch {
    return fresh;
  }
}
const home = load();
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(home));
  } catch {
    // Not saved, still there until the page is closed.
  }
}

export const isFixed = (id: RepairId): boolean => home.fixed.includes(id);
export const fixedCount = (): number => REPAIRS.filter(({ id }) => isFixed(id)).length;
/** What can be repaired now. */
export const openRepairs = (): Repair[] => REPAIRS.filter(({ id }) => !isFixed(id)).slice(0, CHOICE);
/** Repairs left until the next surprise box. */
export const untilBox = (): number => BOX_EVERY - (fixedCount() % BOX_EVERY);

/** Pays for a repair. `box` says that it has brought a surprise box. */
export function payRepair({ id, price }: Repair): { box: boolean } | null {
  if (isFixed(id) || coins() < price) return null;
  payCoins(-price);
  home.fixed.push(id);
  if (id === 'tank') home.fish.push('orange');
  const box = fixedCount() % BOX_EVERY === 0;
  if (box) {
    career.boxes++;
    saveCareer();
  }
  save();
  return { box };
}

export const hasFish = (id: FishId): boolean => home.fish.includes(id);
export const allFish = (): readonly FishId[] => home.fish;
export function buyFish({ id, price }: Fish): boolean {
  if (hasFish(id) || coins() < price) return false;
  payCoins(-price);
  home.fish.push(id);
  save();
  return true;
}

const today = (): string => new Date().toLocaleDateString('sv');
export const isHungry = (): boolean => isFixed('tank') && home.fed !== today();
/** Once a day the fish thank for their food with a few stars. */
export function feedFish(): boolean {
  if (!isHungry()) return false;
  home.fed = today();
  payCoins(FEED_COINS);
  save();
  return true;
}
