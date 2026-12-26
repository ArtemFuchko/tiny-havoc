import { iconUrl, type IconId } from './icons';
import { SKINS, paintPart, type Skin } from './index';

// Hands the parts of the chosen car to CSS: --part-round, --part-arrow and plates in four proportions.
const PLATES = { long: [320, 66], mid: [200, 62], short: [124, 46], tiny: [92, 42] } as const;
const SHARED: readonly IconId[] = ['shield', 'brake', 'pause', 'sound', 'mute', 'gear', 'info', 'coin'];
interface Outfit { values: readonly (readonly [name: string, value: string])[]; pictures: readonly HTMLImageElement[]; ready: Promise<unknown> }
const outfits = new Map<string, Outfit>();
let wanted = '';

/** A short address instead of a picture written out in CSS, which the browser would read again and again. */
function shortUrl(canvas: HTMLCanvasElement): string {
  const bytes = Uint8Array.from(atob(canvas.toDataURL().split(',')[1] ?? ''), (char) => char.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
}

function outfitOf(car: string): Outfit {
  const known = outfits.get(car);
  if (known) return known;
  const { base, dark, light, accent, title = [light, base] } = SKINS[car] ?? (SKINS.Speedster as Skin);
  const parts: [string, string][] = [
    ['--part-round', shortUrl(paintPart(car, 'round'))],
    ['--part-arrow', shortUrl(paintPart(car, 'arrow'))],
    ...Object.entries(PLATES).map(([name, [w, h]]): [string, string] => [`--plate-${name}`, shortUrl(paintPart(car, 'bar', w, h))]),
  ];
  const pictures = parts.map(([, src]) => Object.assign(new Image(), { src }));
  const outfit: Outfit = {
    values: [...parts.map(([name, src]) => [name, `url(${src})`] as const), ['--skin', title[1]], ['--skin-light', title[0]], ['--skin-dark', dark], ['--skin-accent', accent]],
    pictures, // kept, so the browser does not throw them away
    ready: Promise.allSettled(pictures.map((picture) => picture.decode())),
  };
  outfits.set(car, outfit);
  return outfit;
}

/** All buttons and plates take the look of this car as soon as its parts are ready, without a blink in between. */
export function dress(car: string): void {
  if (car === wanted) return;
  const { style } = document.documentElement;
  if (!wanted) for (const id of SHARED) style.setProperty(`--icon-${id}`, `url(${iconUrl(id)})`);
  wanted = car;
  const { values, ready } = outfitOf(car);
  void ready.then(() => {
    if (car === wanted) for (const [name, value] of values) style.setProperty(name, value);
  });
}
