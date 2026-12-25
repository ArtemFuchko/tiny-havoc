import type { TrackPlan } from '../maps/plan';

// Small pictures of cars and maps, taken from the game by scripts/thumbs.mjs.
const pictures = import.meta.glob<string>('../assets/thumbs/*.webp', { query: '?url', import: 'default', eager: true });
const url = (name: string): string => pictures[`../assets/thumbs/${name}.webp`] ?? '';

export const carThumb = (car: string): string => url(car.toLowerCase());
export const mapThumb = ({ theme }: TrackPlan): string => url(theme);

export function picture(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  image.alt = '';
  image.draggable = false;
  return image;
}
