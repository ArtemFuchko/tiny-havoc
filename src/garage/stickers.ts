import type { Text } from '../i18n';
import { PACKS, type Tier } from './packs';
import { GOLDEN } from './packs/golden';
import { draw, type Part } from './pen';

export type StickerId = string;
export interface Sticker { id: StickerId; name: string; tier: Tier; price: number; pack: string; parts: readonly Part[] }

/** A race pays 25 to 120 coins, so even a common sticker takes a few good races. */
export const TIERS: Record<Tier, { name: Text; price: number; color: string }> = {
  0: { name: 'Video', price: 900, color: '#3fd07a' },
  1: { name: 'Common', price: 500, color: '#c6ccd9' },
  2: { name: 'Rare', price: 1000, color: '#45a5ff' },
  3: { name: 'Epic', price: 2000, color: '#b265ff' },
  4: { name: 'Legendary', price: 4000, color: '#ffc02e' },
};

const all = new Map<StickerId, Sticker>([...PACKS, { id: 'golden', stickers: GOLDEN }].flatMap((pack) => pack.stickers.map(([id, name, tier, parts]) => [id, { id, name, tier, price: TIERS[tier].price, pack: pack.id, parts }] as const)));
export const stickerOf = (id: StickerId): Sticker | undefined => all.get(id);

/** Rivals decorate their cars too, mostly with stickers of their own pack. */
export function rivalLook(car: string): { hood?: StickerId; doors?: StickerId } {
  const own = PACKS.find(({ name }) => name === car) ?? PACKS[0];
  const pick = (): StickerId | undefined => (Math.random() < 0.7 ? own?.stickers[Math.floor(Math.random() * own.stickers.length)]?.[0] : undefined);
  return { hood: pick(), doors: pick() };
}

const TAU = Math.PI * 2;
const EDGE = 0.036; // width of the white paper around a sticker, as a share of the picture

/** The sticker as a picture, with the white paper edge real stickers have. */
export function stickerImage(id: StickerId, size = 256): HTMLCanvasElement {
  const blank = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    return [canvas, canvas.getContext('2d') as CanvasRenderingContext2D];
  };
  const [art, a] = blank();
  a.translate(size * 0.075, size * 0.075);
  a.scale(size * 0.0085, size * 0.0085);
  draw(a, all.get(id)?.parts ?? []);
  const [picture, p] = blank();
  for (let i = 0; i < 24; i++) p.drawImage(art, Math.cos((i / 24) * TAU) * size * EDGE, Math.sin((i / 24) * TAU) * size * EDGE);
  p.globalCompositeOperation = 'source-in';
  p.fillStyle = '#ffffff';
  p.fillRect(0, 0, size, size);
  p.globalCompositeOperation = 'source-over';
  p.drawImage(art, 0, 0);
  return picture;
}

const toys = import.meta.glob<string>('../assets/stickers/*.webp', { query: '?url', import: 'default', eager: true });
/** The same sticker as a toy: what lies in the shop and in the surprise box. On a car it is printed flat. */
export function stickerToy(id: StickerId): HTMLElement {
  const url = toys[`../assets/stickers/${id}.webp`];
  if (!url) return stickerImage(id, 240); // a new sticker without its photograph yet
  return Object.assign(new Image(), { src: url, alt: '', draggable: false, decoding: 'async' });
}
