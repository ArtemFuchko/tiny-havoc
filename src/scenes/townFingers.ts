import { view } from '../core/renderer';
import { THINGS } from '../town/things';
import { headings, slideView, turnView } from '../town/view';
import { beginLine, endLine, forgetLine, goOn, hasBrushInHand } from './townBrush';
import { carNow, drawCard, drawTab, putAside, takeThing } from './townTab';
import { carryTo, costs, grab, heldThing, leaveHand, moveHeld, spotUnder, thingAt } from './townHand';

// Fingers, the mouse and the arrow keys while the garage of a car is open. A thing is pulled over the plot, the bare ground slides under the camera.
const BORDER = 0.13; // share of the picture at its edges where the plot moves on by itself under a carried thing
const PUSH = 420; // pixels a second there
let pulling = false;
let finger: { x: number; y: number } | null = null; // carries something right now
let last = { x: 0, z: 0 };

/** Fingers on the picture. */
export const onPlot = {
  down(x: number, y: number): void {
    if (hasBrushInHand()) return beginLine(carNow(), spotUnder(carNow(), x, y));
    const at = thingAt(carNow(), x, y);
    pulling = at !== undefined;
    last = spotUnder(carNow(), x, y);
    if (at === undefined || at < 0) return;
    leaveHand();
    putAside();
    grab(carNow(), at);
    drawCard();
  },
  move(x: number, y: number, dx: number, dy: number): void {
    if (hasBrushInHand()) {
      finger = { x, y };
      return goOn(spotUnder(carNow(), x, y));
    }
    if (!pulling) return slideView(dx, dy);
    finger = { x, y };
    const now = spotUnder(carNow(), x, y);
    moveHeld(now.x - last.x, now.z - last.z);
    last = now;
    drawCard();
  },
  up(): void {
    finger = null;
    if (hasBrushInHand()) endLine();
  },
  /** A second finger came: it moves the picture, nothing is drawn. */
  cancel(): void {
    finger = null;
    forgetLine();
  },
  /** A tap on the bare ground: what is owned goes down, what is new comes there. */
  tap(): void {
    finger = null;
    if (hasBrushInHand()) {
      endLine();
      return drawTab();
    }
    if (pulling || !heldThing()) return;
    if (costs()) carryTo(last.x, last.z);
    else leaveHand();
    drawTab();
  },
  /** Two fingers or the right button turn the plot, the wheel brings it closer. */
  view: turnView,
};
/** Cards can be pulled out of the shelf. */
export const onShelf = {
  take(card: HTMLElement, x: number, y: number): void {
    const thing = THINGS.find(({ id }) => id === card.dataset.thing);
    if (thing) takeThing(thing, spotUnder(carNow(), x, y));
  },
  move(x: number, y: number): void {
    const { x: px, z } = spotUnder(carNow(), x, y);
    carryTo(px, z);
    drawCard();
  },
  back(): void {
    leaveHand();
    drawCard();
  },
};

/** The plot moves on while a thing is held at the edge of the picture. */
export function carryOn(dt: number): void {
  if (!finger || !(heldThing() || hasBrushInHand())) return;
  const push = (at: number, long: number): number => (at < long * BORDER ? 1 : at > long * (1 - BORDER) ? -1 : 0);
  const [px, py] = [push(finger.x, view.width), push(finger.y, view.height)];
  if (!px && !py) return;
  slideView(px * PUSH * dt, py * PUSH * dt);
  const now = spotUnder(carNow(), finger.x, finger.y);
  if (hasBrushInHand()) return goOn(now);
  moveHeld(now.x - last.x, now.z - last.z);
  last = now;
}

/** The arrow keys push the thing in the hand, as the camera sees it. */
export function nudgeThing(x: number, y: number): boolean {
  if (!heldThing()) return false;
  if (x || y) {
    const { right, up } = headings();
    moveHeld((right[0] * x - up[0] * y) / 2, (right[1] * x - up[1] * y) / 2);
    drawCard();
  }
  return true;
}
