import { coins, payCoins } from '../garage/profile';
import { note } from '../platform/stats';
import { book, save } from './book';
import type { Brush } from './brushes';
import { blank, pack, packLinks, unpack, unpackLinks, type Link } from './soil';
import { townNow } from './which';

// What is drawn on the ground of the plots, as it is saved, and the brushes the player owns. Pure data.
interface Drawing { soil?: string; rows?: number[] }
const known = new Map<string, { text: string | undefined; cells: Uint8Array }>(); // unpacked
/** Everything that is drawn there, to compare and to bring back. */
export const drawingOf = (car: string): Drawing => ({ soil: book().plots[car]?.soil, rows: book().plots[car]?.rows });
export function soilOf(car: string): Uint8Array {
  const text = drawingOf(car).soil;
  const key = `${townNow()} ${car}`;
  let one = known.get(key);
  if (!one || one.text !== text) known.set(key, (one = { text, cells: text ? unpack(text) : blank() }));
  return one.cells;
}
export const linksOf = (car: string): Link[] => unpackLinks(drawingOf(car).rows);
export function setDrawing(car: string, { soil, rows }: Drawing): void {
  const plot = book().plots[car];
  if (plot) Object.assign(plot, { soil, rows });
  save();
}
export const keepSoil = (car: string, cells: Uint8Array): void => setDrawing(car, { ...drawingOf(car), soil: pack(cells) });
export const keepLinks = (car: string, links: readonly Link[]): void => setDrawing(car, { ...drawingOf(car), rows: packLinks(links) });

export const hasBrush = ({ id }: Brush): boolean => !!book().brushes?.includes(id);
export function buyBrush(brush: Brush): boolean {
  if (hasBrush(brush) || coins() < brush.price) return false;
  payCoins(-brush.price);
  book().brushes = [...(book().brushes ?? []), brush.id];
  save();
  note('buy', { what: 'brush', id: brush.id, price: brush.price });
  return true;
}
