import type { TrackPlan } from '../maps/plan';

// Small pictures of cars and maps, taken from the game by scripts/thumbs.mjs. The toys of the tabs come from art/icons.
const pictures = import.meta.glob<string>('../assets/thumbs/*.webp', { query: '?url', import: 'default', eager: true });
const prizes = import.meta.glob<string>('../assets/prizes/*.webp', { query: '?url', import: 'default', eager: true });
const url = (name: string): string => pictures[`../assets/thumbs/${name}.webp`] ?? '';

export const carThumb = (car: string): string => url(car.toLowerCase());
/** What stands on a tab: the chosen car itself, in the hall cast in gold, or a toy. */
export const tabToy = (tab: 'home' | 'maps' | 'style' | 'hall' | 'cars' | 'town', car: string): string => url(`tab_${tab === 'cars' ? car.toLowerCase() : tab === 'hall' ? `hall_${car.toLowerCase()}` : tab === 'town' ? 'maps' : tab}`);
export const logo = (): string => url('logo');
/** The picture of a whole world for its screen. */
export const worldPicture = (id: string): string => url(`world_${id}`);
export const mapThumb = ({ theme }: TrackPlan): string => url(theme);

/** A thing for the plots of the town, or a part of a garage. */
export const townThumb = (id: string): string => url(`town_${id}`);
/** The same thing large, for the screen of a present; it is fetched only then. */
export const prizePicture = (id: string): string => prizes[`../assets/prizes/${id}.webp`] ?? townThumb(id);
export const thingThumb = (id: string): string => url(`thing_${id}`);

const drawn = new WeakMap<TrackPlan, string>();
/** The road of a track that the player has drawn. */
export function trackThumb(plan: TrackPlan): string {
  const known = drawn.get(plan);
  if (known) return known;
  const [w, h] = [240, 150];
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  c.fillStyle = '#cf9152';
  c.fillRect(0, 0, w, h);
  const [xs, zs] = [plan.layout.map(([x]) => x), plan.layout.map(([, z]) => z)];
  const [left, back] = [Math.min(...xs), Math.min(...zs)];
  const [wide, deep] = [Math.max(...xs) - left, Math.max(...zs) - back];
  const k = Math.min((w - 40) / wide, (h - 58) / deep);
  const road = new Path2D();
  plan.layout.forEach(([x, z]) => road.lineTo(w / 2 + (x - left - wide / 2) * k, (h - 22) / 2 + (z - back - deep / 2) * k));
  road.closePath();
  c.lineJoin = 'round';
  for (const [color, line] of [['#221c26', 20], ['#e03a30', 14], ['#fff6e2', 9]] as const) {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke(road);
  }
  drawn.set(plan, canvas.toDataURL());
  return drawn.get(plan) as string;
}

export function picture(src: string): HTMLImageElement {
  const image = new Image();
  image.src = src;
  image.alt = '';
  image.draggable = false;
  return image;
}
