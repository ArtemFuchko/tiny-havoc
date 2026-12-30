import { note } from '../platform/stats';
import type { StickerId } from './stickers';

/** How the player dressed one car. No paint means the factory colour, `null` means no sticker. */
export interface Look { paint?: string; hood?: StickerId | null; doors?: StickerId | null }
export type Spot = 'hood' | 'doors';
/** Where the buttons stand on a phone. */
export type Layout = 'split' | 'left';
interface Profile { layout: Layout; coins: number; owned: StickerId[]; looks: Record<string, Look>; car: number; map: string; nextVideo: number; tested: boolean }

export const PAINTS = ['#dc1c17', '#ff7a10', '#ffc107', '#7cc51e', '#13884a', '#12a7b8', '#1257e6', '#6a1fd0', '#f73fa2', '#f2f0ea', '#8a8f9c', '#25242b'] as const;

/** Polished metal instead of paint, for whoever has caught all golden animals of a world. */
export const GOLD_PAINT = '#ffc21f';
export const CHROME_PAINT = '#e4ebf7';
export const EMERALD_PAINT = '#12b860';

const KEY = 'tiny-havoc';
const PRIZES = [120, 90, 70, 55, 45, 35, 30, 25] as const;
const HIT_BONUS = 5;

/** Stars for trying everything while the game is being made, once in every browser. Goes away before the release. */
const TEST_STARS = 10_000;

/** Storage may be blocked inside an iframe; the game then simply forgets things after a reload. */
function load(): Profile {
  const found: Profile = { layout: 'split', coins: 100, owned: [], looks: {}, car: -1, map: '', nextVideo: 0, tested: false };
  try {
    Object.assign(found, JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Profile>);
  } catch {
    // Starts from the beginning.
  }
  return found.tested ? found : { ...found, coins: Math.max(found.coins, TEST_STARS), tested: true };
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
export const ownedStickers = (): readonly StickerId[] => profile.owned;
export const lookOf = (car: string): Look => profile.looks[car] ?? {};
/** What the player had last; -1 before the first visit. */
export const lastCar = (): number => profile.car;

export const buttonLayout = (): Layout => (profile.layout === 'left' ? 'left' : 'split');

export function rememberLayout(layout: Layout): void {
  profile.layout = layout;
  save();
}

export const lastMap = (): string => profile.map;

export function rememberMap(name: string): void {
  profile.map = name;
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
  note('buy', { what: 'sticker', id, price });
  return true;
}

const VIDEO_PAUSE = 60_000; // milliseconds between two videos
export const VIDEO_COINS = 100;

/** Seconds until the next video, 0 when it is possible now. */
export const videoWait = (): number => Math.max(0, Math.ceil((profile.nextVideo - Date.now()) / 1000));

export type VideoPrize = 'coins' | { sticker: StickerId };

/** The player has watched a video to the end. */
export function rewardVideo(prize: VideoPrize): void {
  if (prize === 'coins') profile.coins += VIDEO_COINS;
  else giveSticker(prize.sticker);
  profile.nextVideo = Date.now() + VIDEO_PAUSE;
  save();
}

export function giveSticker(id: StickerId): void {
  if (!owns(id)) profile.owned.push(id);
  save();
}
export function payCoins(amount: number): void {
  profile.coins += amount;
  save();
}

/** Pays for a finished race, `times` for days with double stars, and returns the amount. */
export function payPrize(place: number, hits: number, times = 1): number {
  const prize = ((PRIZES[place - 1] ?? 20) + hits * HIT_BONUS) * times;
  payCoins(prize);
  return prize;
}
