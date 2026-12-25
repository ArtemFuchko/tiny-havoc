import { DESK } from '../builder/grid';
import { lookAgain, lookDown, slide } from '../core/bird';
import { renderer, view } from '../core/renderer';
import type { TrackPlan } from '../maps/plan';

// What the camera over the desk looks at, and when the picture has to be drawn again: most of the time it stays the same and the phone can rest.
const ALL = { left: DESK.left, right: DESK.right, back: DESK.back - 70, front: DESK.front + 190 }; // panels cover the lower edge
let stale = false;
let size = 0;

/** Something on the desk has changed, its shadow too. */
export function redraw(): void {
  stale = true;
  renderer.shadowMap.needsUpdate = true;
}
export function builderPicture(): boolean {
  if (size !== view.width * view.height) {
    size = view.width * view.height;
    lookAgain();
    stale = true;
  }
  const now = stale;
  stale = false;
  return now;
}

export const seeAll = (): void => lookDown(ALL, DESK);
/** The buttons stand on the right side and the name at the top, so there is more room there. With the `shelf` of things the lower edge is covered too. */
export function seeTrack({ layout }: TrackPlan, shelf = false): void {
  const [xs, zs] = [layout.map(([x]) => x), layout.map(([, z]) => z)];
  const [left, right, back, front] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  lookDown({ left: left - 140, right: right + 280, back: back - 60 - (front - back) * (shelf ? 0.2 : 0.42), front: front + 70 + (shelf ? (front - back) * 0.5 : 0) });
}
export function seeMore(dx: number, dy: number, closer: number, x: number, y: number): void {
  slide(dx, dy, closer, x, y);
  stale = true;
}
