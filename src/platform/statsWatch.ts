import { counting, newPlay, note, playBegins, send } from './stats';
import { leaveRace, lookAtRace, metreNow } from './statsRace';

// Counts a play from outside: loading, minutes, screens, buttons after a race, mistakes. `main` only has to import it.
// A play begins when the menu is there and goes on while the page can be seen, as CrazyGames counts it.
const PULSE = 30; // seconds
const NAP = 30 * 60; // whoever comes back later than that begins a new play
const MISTAKES = 10; // of one play, more would only say the same
const BUTTONS = { onward: 'next', again: 'again', menu: 'menu' } as const;

let ready = false;
let since = 0; // when the seconds that are not told yet began, 0 while nobody looks
let played = 0;
let hidden = 0;
let places = new Set<string>(); // that were open in this play
const mistakes = new Set<string>();

const now = (): number => performance.now() / 1000;
const running = (): number => (since ? Math.min(now() - since, PULSE + 5) : 0); // a computer that has slept did not play

function pulse(): void {
  const s = Math.round(running());
  if (s > 0) {
    played += s;
    note('pulse', { s, ...metreNow() });
  }
  since = ready && document.visibilityState === 'visible' ? now() : 0;
  send();
}

/** Megabytes of everything that was fetched so far. */
function weight(): { mb: number; size: number } {
  const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[];
  const sum = (one: (file: PerformanceResourceTiming) => number): number => Math.round(files.reduce((all, file) => all + one(file), 0) / 1e5) / 10;
  return { mb: sum((file) => file.transferSize), size: sum((file) => file.encodedBodySize) };
}

function begin(ms: number, mb: number, size: number): void {
  ready = true;
  played = 0;
  playBegins();
  note('ready', { ms, mb, size });
  lookAtMenu();
  pulse();
}

function comeAndGo(): void {
  if (document.visibilityState === 'hidden') {
    pulse();
    hidden = now();
  } else if (ready && now() - hidden > NAP) {
    places = new Set();
    newPlay();
    note('load', { ms: 0, reload: false, back: true });
    begin(0, 0, 0);
  } else pulse();
}

const menu = document.querySelector<HTMLElement>('#overlay');
const place = (): string => (menu?.classList.contains('hidden') ? '' : (menu?.dataset.open ?? ''));
function lookAtMenu(): void {
  const open = place();
  if (!ready || !open || places.has(open)) return;
  places.add(open);
  note('open', { place: open });
}

function mistake(text: string, at: string): void {
  if (mistakes.has(text) || mistakes.size >= MISTAKES) return;
  mistakes.add(text);
  note('error', { text: text.slice(0, 200), at: at.slice(0, 60) });
}
const fileOf = (address: string): string => address.split(/[?#]/)[0]?.split('/').pop() ?? ''; // never the whole address of the page

function watchMistakes(): void {
  addEventListener('error', ({ message, filename, lineno, colno }) => mistake(message || 'unknown', `${fileOf(filename ?? '')}:${lineno}:${colno}`));
  addEventListener('unhandledrejection', ({ reason }) => mistake(reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason), 'promise'));
  document.addEventListener('webglcontextlost', () => mistake('The graphics card has given up', 'webgl'), true);
}

function watch(): void {
  newPlay();
  performance.setResourceTimingBufferSize(2000);
  const [page] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  note('load', { ms: Math.round(performance.now()), reload: page?.type === 'reload', back: false });
  send();
  watchMistakes();
  const splash = document.querySelector('#splash');
  const lifted = new MutationObserver(() => {
    if (ready || !splash?.classList.contains('gone')) return;
    lifted.disconnect();
    const { mb, size } = weight();
    begin(Math.round(performance.now()), mb, size);
  });
  if (splash) lifted.observe(splash, { attributeFilter: ['class'] });
  if (menu) new MutationObserver(lookAtMenu).observe(menu, { attributeFilter: ['class', 'data-open'] });
  document.addEventListener('click', ({ target }) => {
    const button = (target as Element).closest?.('#onward:not(.locked), #again, #menu');
    if (button) note('tap', { button: BUTTONS[button.id as keyof typeof BUTTONS] });
  }, true);
  setInterval(() => since && pulse(), PULSE * 1000);
  document.addEventListener('visibilitychange', comeAndGo);
  addEventListener('pagehide', () => {
    leaveRace();
    pulse();
  });
  let last = performance.now();
  const frame = (time: number): void => {
    lookAtRace((time - last) / 1000, played + Math.round(running()));
    last = time;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

if (counting) watch();
