import type { TrackPlan } from '../maps/plan';

// Small pictures of cars and maps, taken from the game by scripts/thumbs.mjs. The toys of the tabs come from art/icons.
const pictures = import.meta.glob<string>('../assets/thumbs/*.webp', { query: '?url', import: 'default', eager: true });
const url = (name: string): string => pictures[`../assets/thumbs/${name}.webp`] ?? '';

export const carThumb = (car: string): string => url(car.toLowerCase());
/** What stands on a tab: the chosen car itself, or a toy. */
export const tabToy = (tab: 'maps' | 'paint' | 'stickers' | 'cars', car: string): string => url(`tab_${tab === 'cars' ? car.toLowerCase() : tab}`);
export const logo = (): string => url('logo');
export const mapThumb = ({ theme }: TrackPlan): string => url(theme);

export function picture(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  image.alt = '';
  image.draggable = false;
  return image;
}
