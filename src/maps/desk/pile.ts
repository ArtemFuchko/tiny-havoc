import type { PropName, Props, Place } from '../kit';
import { put, spot } from '../kit';
import { crossed } from '../borders';
import { beside } from '../sweep';
import { RAIL, TRACK_LENGTH, pointAt } from '../track';
import { supports } from './deck';
import { TOP } from './room';

/** Things that will be put on the desk together: copies of one thing share one draw call. */
export type Pile = Map<PropName, Place[]>;
export const more = (pile: Pile, name: PropName, place: Place): void => void pile.set(name, [...(pile.get(name) ?? []), place]);

/** Many copies, or far from the road: fewer triangles are enough. */
const LIGHT: ReadonlySet<PropName> = new Set(['paperball', 'scissors', 'eraser', 'sharpener', 'tape', 'calculator']);
export const putPile = (props: Props, pile: Pile): void => pile.forEach((places, name) => void put(props, name, places, LIGHT.has(name) || places.length > 12));

export const THICK = 0.62; // of a book, in its own size
const COLORS = ['book_green', 'book_red', 'book_blue'] as const;
/** Book stacks that hold the cardboard. */
export function stackUnder(pile: Pile, held: (metres: number) => boolean): void {
  supports(held).forEach(({ x, z, tall, turn }, n) => {
    const count = Math.max(1, Math.round((tall - TOP) / (THICK * 7)));
    const size = (tall - TOP) / count / THICK;
    for (let k = 0; k < count; k++) more(pile, COLORS[(k + n) % 3] as PropName, spot(x, TOP + k * THICK * size, z, size, turn + Math.sin(k * 9 + n * 4) * 7 + (k % 2) * 180));
  });
}

export const PENCIL = 2.7; // size of the pencils beside the main road; sharp bends of the shortcut need short ones
/** Pencils lie end to end along a road instead of a guardrail. */
export function layPencils(pile: Pile, route: number, line: number, first: number, last: number, size: number, skip: (metres: number) => boolean): void {
  let k = line > 0 ? 0 : 1;
  let from = beside(pointAt(first, route), line);
  for (let metres = first + 1; metres < last; metres++) {
    const p = pointAt(metres, route);
    const to = beside(p, line);
    if (!p.solid || skip(metres)) from = to; // an opening: begin again behind it
    const long = from.distanceTo(to);
    if (long < 6.4 * size) continue;
    const back = k % 4 > 1;
    const middle = from.clone().add(to).multiplyScalar(0.5);
    const lean = (Math.asin((to.y - from.y) / long) * 180) / Math.PI;
    more(pile, k % 2 ? 'pencil' : 'pencil_red', spot(middle.x, middle.y, middle.z, size, (Math.atan2(-(to.z - from.z), to.x - from.x) * 180) / Math.PI + (back ? 180 : 0), back ? -lean : lean));
    k++;
    from = to;
  }
}
/** Both sides of the main road. */
export function layBorders(pile: Pile): void {
  for (const s of [-1, 1]) layPencils(pile, 0, s * (RAIL + 1), 0, TRACK_LENGTH, PENCIL, (metres) => crossed(metres, s * (RAIL + 1), 1));
}
