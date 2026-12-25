import { giveSticker, owns, payCoins } from '../garage/profile';
import { PACKS } from '../garage/packs';
import { stickerOf, type StickerId } from '../garage/stickers';
import { career, saveCareer } from './store';

// Surprise boxes are only won, never sold. Inside are coins or a sticker the player does not have yet.
export type Prize = { coins: number } | { sticker: StickerId };
const COINS: readonly (readonly [coins: number, weight: number])[] = [[80, 40], [120, 32], [200, 20], [400, 8]];
const RARITY = [10, 56, 28, 12, 4] as const; // weight by tier, 0 is a sticker for a video
const STICKER_SHARE = 0.45;

function draw<T>(list: readonly (readonly [T, number])[]): T | undefined {
  let left = Math.random() * list.reduce((sum, [, weight]) => sum + weight, 0);
  return list.find(([, weight]) => (left -= weight) < 0)?.[0];
}

export const boxes = (): number => career.boxes;

export function openBox(): Prize | null {
  if (career.boxes <= 0) return null;
  career.boxes--;
  saveCareer();
  const missing = PACKS.flatMap(({ stickers }) => stickers.map(([id]) => id)).filter((id) => !owns(id));
  const sticker = Math.random() < STICKER_SHARE ? draw(missing.map((id) => [id, RARITY[stickerOf(id)?.tier ?? 1] ?? 1] as const)) : undefined;
  if (sticker) {
    giveSticker(sticker);
    return { sticker };
  }
  const coins = draw(COINS) ?? 80;
  payCoins(coins);
  return { coins };
}
