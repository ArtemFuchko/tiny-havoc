import { coins, payCoins } from '../garage/profile';
import type { Text } from '../i18n';
import type { PropName } from '../maps/kit';
import { note } from '../platform/stats';
import { book, save } from './book';
import type { TownId } from './plans';
import { townNow } from './which';

// Four shops at the square of every town. The player opens them for stars, then each of them has some stars waiting once a day. Pure data, nothing here changes a race.
export interface Shop { id: PropName; name: Text; price: number; daily: number; x: number; z: number; turn: number }
export const SHOP_SIZE = 1.4; // of the models, and all of them show their fronts to the camera
export const SHOPS: Record<TownId, readonly Shop[]> = {
  yard: [
    { id: 'shop_tyres', name: 'Tyre shop', price: 300, daily: 15, x: -23, z: -19.5, turn: -45 }, { id: 'shop_cafe', name: 'Café', price: 600, daily: 30, x: 16.8, z: -20.5, turn: -90 },
    { id: 'shop_paint', name: 'Paint shop', price: 1000, daily: 50, x: -20.6, z: 18.6, turn: 0 }, { id: 'shop_parts', name: 'Spare parts', price: 1500, daily: 75, x: 17.2, z: 20, turn: -45 },
  ],
  winter: [
    { id: 'shop_cocoa', name: 'Hot cocoa', price: 300, daily: 15, x: -25, z: -22.5, turn: -45 }, { id: 'shop_skates', name: 'Skates', price: 600, daily: 30, x: 19.6, z: -21.4, turn: -90 },
    { id: 'shop_ginger', name: 'Gingerbread', price: 1000, daily: 50, x: -23.8, z: 22.8, turn: 0 }, { id: 'shop_gifts', name: 'Presents', price: 1500, daily: 75, x: 19.2, z: 23.2, turn: -45 },
  ],
  jungle: [
    { id: 'shop_juice', name: 'Juice bar', price: 300, daily: 15, x: -23, z: -20, turn: -45 }, { id: 'shop_hats', name: 'Explorer hats', price: 600, daily: 30, x: 18.6, z: -19.8, turn: -90 },
    { id: 'shop_flowers', name: 'Flower shop', price: 1000, daily: 50, x: -21.6, z: 21, turn: 0 }, { id: 'shop_drums', name: 'Drum shop', price: 1500, daily: 75, x: 18.4, z: 21.6, turn: -45 },
  ],
};
export const shopsHere = (): readonly Shop[] => SHOPS[townNow()];
const today = (): string => new Date().toDateString();
export const isOpen = ({ id }: Shop): boolean => book().shops?.[id] !== undefined;
/** Stars wait in it, once a day. The day it is opened counts as the first one. */
export const hasStars = (shop: Shop): boolean => isOpen(shop) && book().shops?.[shop.id] !== today();
export function openShop(shop: Shop): boolean {
  if (isOpen(shop) || coins() < shop.price) return false;
  payCoins(-shop.price);
  book().shops = { ...book().shops, [shop.id]: '' };
  save();
  note('buy', { what: 'shop', id: shop.id, price: shop.price });
  return true;
}
/** Takes the stars of today and tells how many. */
export function takeStars(shop: Shop): number {
  if (!hasStars(shop)) return 0;
  book().shops = { ...book().shops, [shop.id]: today() };
  payCoins(shop.daily);
  save();
  return shop.daily;
}
