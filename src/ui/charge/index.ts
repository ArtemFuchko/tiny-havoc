import { view } from '../../core/renderer';
import { el } from '../dom';
import { paintSheet } from './brush';
import { FRAMES } from './frames';

// The whole screen shows that the super is ready, every car in its own way.
let shown = '';

/** Paints the frame of this car before the race, so nothing has to be painted while it is driving. */
export function prepareCharge(car: string): void {
  const key = `${car} ${view.width}x${view.height}`;
  const painter = FRAMES[car];
  if (key === shown || !painter) return;
  shown = key;
  const frame = el('#charge');
  frame.dataset.car = car;
  const picture = paintSheet(painter, Math.min(2.6, Math.max(1, view.width / view.height)));
  picture.toBlob((blob) => {
    if (!blob || key !== shown) return;
    if (frame.dataset.url) URL.revokeObjectURL(frame.dataset.url);
    frame.dataset.url = URL.createObjectURL(blob);
    frame.style.backgroundImage = `url(${frame.dataset.url})`;
  });
}
