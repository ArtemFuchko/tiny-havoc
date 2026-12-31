import { counted, share } from '../core/queue';
import { el } from './dom';

// The key art stands in front of everything until the menu has something to show. Its bar, and the one in front of a race, tell how much has arrived.
const SHORTEST = 1200; // milliseconds from the start of the page, a flash of a picture would only annoy
const HEAD = 0.18; // of the bar on the key art belongs to the code, which is here already
const STEP = 200; // milliseconds between two looks
const QUIET = 250; // milliseconds: a race that is nearly ready needs no bar

/** Shows on a bar how the files arrive. It never goes back, although new ones are asked for on the way. Returns how to stop it. */
function watchFiles(where: string, head: number): () => void {
  const bar = el(`${where} .arriving u`);
  const since = counted();
  let most = head;
  const look = (): void => {
    most = Math.max(most, head + (1 - head) * share(since) * 0.97);
    bar.style.setProperty('--share', `${most * 100}%`);
  };
  bar.style.setProperty('--share', `${head * 100}%`);
  const timer = setInterval(look, STEP);
  return () => {
    clearInterval(timer);
    bar.style.setProperty('--share', '100%');
  };
}

export function liftSplash(ready: Promise<unknown>): void {
  const stop = watchFiles('#splash', HEAD);
  void ready.then(() => {
    stop();
    setTimeout(() => el('#splash').classList.add('gone'), Math.max(0, SHORTEST - performance.now()));
  });
}

/** Nothing behind the cover has to be drawn, the files need the computer for themselves. */
export const isWaiting = (): boolean => document.body.classList.contains('fetching');

/** Covers the menu until the files of a race are there. False when they do not come. `nearly`: most likely they are here already. */
export async function waitingFor(files: () => Promise<unknown>, nearly: boolean): Promise<boolean> {
  const cover = document.body.classList;
  const stop = watchFiles('#fetching', 0.04);
  const slow = setTimeout(() => cover.add('fetching'), nearly ? QUIET : 0);
  if (!nearly) await new Promise((painted) => setTimeout(() => requestAnimationFrame(() => setTimeout(painted)))); // a new map keeps the computer busy, the cover comes first
  try {
    await files();
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(slow);
    stop();
    cover.remove('fetching');
  }
}
