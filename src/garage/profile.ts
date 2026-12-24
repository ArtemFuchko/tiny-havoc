import type { StickerId } from './stickers';

/** How the player dressed one car. No paint means the factory colour, `null` means no sticker. */
export interface Look { paint?: string; hood?: StickerId | null; doors?: StickerId | null }
export type Spot = 'hood' | 'doors';
interface Profile { coins: number; owned: StickerId[]; looks: Record<string, Look>; car: number; map: number }

export const PAINTS = ['#dc1c17', '#ff7a10', '#ffc107', '#7cc51e', '#13884a', '#12a7b8', '#1257e6', '#6a1fd0', '#f73fa2', '#f2f0ea', '#8a8f9c', '#25242b'] as const;

const KEY = 'tiny-havoc';
const PRIZES = [120, 90, 70, 55, 45, 35, 30, 25] as const;
const HIT_BONUS = 5;

/** Storage may be blocked inside an iframe; the game then simply forgets things after a reload. */
function load(): Profile {
  const fresh: Profile = { coins: 100, owned: [], looks: {}, car: 0, map: 0 };
  try {
    return { ...fresh, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Profile>) };
  } catch {
    return fresh;
  }
}

const profile = load();

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Not saved, still works until the page is closed.
  }
}

export const coins = (): number => profile.coins;
export const owns = (id: StickerId): boolean => profile.owned.includes(id);
export const lookOf = (car: string): Look => profile.looks[car] ?? {};
export const lastCar = (): number => profile.car;

export const lastMap = (): number => profile.map;

export function rememberMap(index: number): void {
  profile.map = index;
  save();
}

export function rememberCar(index: number): void {
  profile.car = index;
  save();
}

export function changeLook(car: string, change: Look): void {
  profile.looks[car] = { ...lookOf(car), ...change };
  save();
}

export function buySticker(id: StickerId, price: number): boolean {
  if (owns(id)) return true;
  if (profile.coins < price) return false;
  profile.coins -= price;
  profile.owned.push(id);
  save();
  return true;
}

/** Pays for a finished race and returns the amount. */
export function payPrize(place: number, hits: number): number {
  const prize = (PRIZES[place - 1] ?? 20) + hits * HIT_BONUS;
  profile.coins += prize;
  save();
  return prize;
}
