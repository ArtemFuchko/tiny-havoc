// Small pictures of cars and things, taken from the game by scripts/thumbs.mjs. The toys of the tabs come from art/icons.
const pictures = import.meta.glob<string>('../assets/thumbs/*.webp', { query: '?url', import: 'default', eager: true });
const prizes = import.meta.glob<string>('../assets/prizes/*.webp', { query: '?url', import: 'default', eager: true });
const url = (name: string): string => pictures[`../assets/thumbs/${name}.webp`] ?? '';

export const carThumb = (car: string): string => url(car.toLowerCase());
/** What stands on a tab: the chosen car itself, in the hall cast in gold, or a toy. */
export const tabToy = (tab: 'home' | 'style' | 'paint' | 'stickers' | 'hall' | 'cars' | 'town', car: string): string => url(`tab_${tab === 'cars' ? car.toLowerCase() : tab === 'hall' ? `hall_${car.toLowerCase()}` : tab}`);
export const logo = (): string => url('logo');
/** The picture of a whole world for its screen. */
export const worldPicture = (id: string): string => url(`world_${id}`);

/** A thing for the plots of the town, or a part of a garage. */
export const townThumb = (id: string): string => url(`town_${id}`);
/** The same thing large, for the screen of a present; it is fetched only then. */
export const prizePicture = (id: string): string => prizes[`../assets/prizes/${id}.webp`] ?? townThumb(id);
export function picture(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  image.alt = '';
  image.draggable = false;
  return image;
}
