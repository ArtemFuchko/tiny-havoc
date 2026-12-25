import { el } from './dom';

// The key art stands in front of everything until the menu has something to show.
const SHORTEST = 1200; // milliseconds from the start of the page, a flash of a picture would only annoy

export function liftSplash(ready: Promise<unknown>): void {
  void ready.then(() => {
    setTimeout(() => el('#splash').classList.add('gone'), Math.max(0, SHORTEST - performance.now()));
  });
}
