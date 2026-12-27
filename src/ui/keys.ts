import { el } from './dom';

// The whole game without a mouse. Arrows or WASD walk over the buttons of the screen on top, SPACE and ENTER press them, ESC goes back.
// SPACE always does the main thing of a screen: starts a race, races again, says OK.
type Side = readonly [x: number, y: number];
const SIDES: Record<string, Side> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
/** Screens from top to bottom: only the first open one listens. `main` is for SPACE, `back` for ESC, `keys` are for this screen only. */
interface Screen { id: string; main: string; first?: string; back?: string; keys?: Record<string, string> }
const SCREENS: readonly Screen[] = [
  { id: '#gift', main: '#gift-go' },
  { id: '#league', main: '#league-done', first: '#open-box', back: '#league-done' },
  { id: '#help', main: '#help-done', back: '#help-done' },
  { id: '#languages', main: '#languages-done', first: '[data-lang].active', back: '#languages-done' },
  { id: '#settings', main: '#settings-done', first: '[data-quality].active', back: '#settings-done' },
  { id: '#pause', main: '#resume' }, // ESC belongs to the pause itself
  { id: '#result', main: '#again', back: '#menu', keys: { KeyQ: '#onward' } },
  { id: '#builder', main: '#builder-acts .main', back: '[data-act=cancel], #builder-back', keys: { KeyR: '[data-act=turn]', Delete: '[data-act=away]', Backspace: '[data-act=away]' } },
  { id: '#world', main: '#go', first: '.pad.active', back: '#world-back' },
  { id: '#overlay', main: '#info .main, #start', first: '#options .active, #options .town-thing', back: '[data-act=away]', keys: { KeyR: '[data-act=turn]', Delete: '[data-act=away]', Backspace: '[data-act=away]', KeyM: '[data-tab=town]', KeyB: '.build', Digit1: '[data-tab=hall]', Digit2: '[data-tab=town]', Digit3: '[data-tab=cars]', Digit4: '[data-tab=home]', Digit5: '[data-tab=style]' } },
];
const OPENS = '[data-tab], .option:not(.build, .thing, .town-thing), .pad:not(.locked), .mode:not(.locked)'; // open as soon as they are reached
const FINGERS_OFF = 900; // milliseconds after a screen has opened: whoever still hammers on SPACE to shoot must not press anything

let top: Screen | undefined;
let opened = 0;
let mark = ''; // how to find the button again after its shelf has been drawn anew
let nudge: (x: number, y: number) => boolean = () => false;

const shown = (sel: string): HTMLButtonElement | undefined => [...document.querySelectorAll<HTMLButtonElement>(sel)].find((b) => b.offsetParent && !b.disabled);
const nameOf = (b: HTMLElement): string => {
  for (const key of ['tab', 'act', 'spot', 'quality', 'layout', 'setting', 'lang']) if (b.dataset[key]) return `[data-${key}="${b.dataset[key]}"]`;
  return b.id ? `#${b.id}` : `[aria-label="${CSS.escape(b.getAttribute('aria-label') ?? '')}"]`;
};

function current(screen: Screen): HTMLButtonElement | undefined {
  const active = document.activeElement;
  if (active instanceof HTMLButtonElement && active.offsetParent && active.closest(screen.id)) return active;
  return mark ? shown(`${screen.id} ${mark}`) : undefined;
}

function settle(screen: Screen, wanted?: HTMLButtonElement): void {
  const button = wanted ?? current(screen) ?? shown(`${screen.id} ${screen.first ?? screen.main}`) ?? shown(screen.main);
  if (!button) return;
  mark = nameOf(button);
  button.focus({ preventScroll: true });
  button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function press(screen: Screen, button: HTMLButtonElement | undefined): void {
  if (!button) return;
  mark = nameOf(button);
  button.click(); // may draw the shelf again or open another screen
  if (!el(screen.id).classList.contains('hidden')) settle(screen, button.isConnected && button.offsetParent && !button.disabled ? button : shown(`${screen.id} ${mark}`));
}

/** The nearest button on this side; what lies straight ahead wins over what is only close. */
function neighbour(screen: Screen, from: HTMLElement, [sx, sy]: Side): HTMLButtonElement | undefined {
  const a = from.getBoundingClientRect();
  let best: HTMLButtonElement | undefined;
  let least = Infinity;
  for (const button of el(screen.id).querySelectorAll<HTMLButtonElement>('button:not([tabindex="-1"])')) {
    if (button === from || button.disabled || !button.offsetParent) continue;
    const b = button.getBoundingClientRect();
    const ahead = sx ? ((b.left + b.right) / 2 - (a.left + a.right) / 2) * sx : ((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2) * sy;
    if (ahead < (sx ? a.width : a.height) * 0.4) continue; // rather beside it than on this side
    const aside = sx ? Math.max(0, a.top - b.bottom, b.top - a.bottom) : Math.max(0, a.left - b.right, b.left - a.right);
    const between = sx ? Math.max(0, sx > 0 ? b.left - a.right : a.left - b.right) : Math.max(0, sy > 0 ? b.top - a.bottom : a.top - b.bottom);
    const far = between + aside * 3 + ahead * 0.1;
    if (far < least) [best, least] = [button, far];
  }
  return best;
}

function walk(screen: Screen, side: Side): void {
  if (!current(screen)) settle(screen);
  const from = current(screen);
  if (!from) return;
  const flip = side[1] && from.closest('.world')?.querySelector<HTMLButtonElement>(side[1] < 0 ? '.flip.up' : '.flip.down');
  if (flip) {
    flip.click();
    mark = '#options .active';
    return settle(screen, shown('#options .active'));
  }
  // From a tab to its shelf and back again, whatever else lies between them.
  if (from.matches('[data-tab]') && side[0] > 0) return settle(screen, shown('#options .active') ?? shown('#options .option'));
  const next = neighbour(screen, from, side);
  if (!next) return;
  if (next.matches('[data-tab]') && !from.matches('[data-tab]')) return settle(screen, shown('[data-tab].active'));
  // Tabs and cards open as soon as they are reached, everything else waits for SPACE.
  if (next.matches(OPENS)) press(screen, next);
  else settle(screen, next);
}

function onKey(e: KeyboardEvent): void {
  const screen = SCREENS.find(({ id }) => !el(id).classList.contains('hidden'));
  if (screen !== top) [top, opened, mark] = [screen, performance.now(), ''];
  if (!screen || e.ctrlKey || e.metaKey || e.altKey) return;
  const side = SIDES[e.code];
  const go = e.code === 'Space' || e.code === 'Enter';
  const own = screen.keys?.[e.code] ?? (e.code === 'Escape' ? screen.back : undefined);
  if (!side && !go && !own) return;
  e.preventDefault();
  if (side) return nudge(...side) ? undefined : walk(screen, side);
  if (e.repeat || performance.now() - opened < (screen.id === '#result' ? FINGERS_OFF : 0)) return;
  if (own) {
    const button = shown(own);
    return button?.matches(OPENS) ? press(screen, button) : button?.click(); // the ring stays where it was, so SPACE still does the main thing
  }
  const at = nudge(0, 0) ? undefined : current(screen); // with a thing in the hand SPACE puts it down
  const free = at?.matches(OPENS); // already open, so SPACE is for the main button
  press(screen, at && !free ? at : shown(screen.main));
}

/** `onNudge` moves what the player holds on the desk and tells whether the arrows have work there. */
export function bindKeys(onNudge: typeof nudge): void {
  nudge = onNudge;
  addEventListener('keydown', onKey);
  // A screen counts as opened when it appears, not when the first key comes.
  const watch = new MutationObserver(() => {
    const now = SCREENS.find(({ id }) => !el(id).classList.contains('hidden'));
    if (now !== top) [top, opened, mark] = [now, performance.now(), ''];
  });
  for (const { id } of SCREENS) watch.observe(el(id), { attributeFilter: ['class'] });
}
