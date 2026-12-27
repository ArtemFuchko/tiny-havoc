import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t, type Text } from '../i18n';
import { flying } from '../weapons/projectiles';
import { el } from './dom';

// One short line at the top edge: what a button has just done when that is hard to see, a few times only, and news from behind the player.
const TIMES = 3; // so often a tip is shown in this browser
const LONG = 2.6; // seconds
const KEY = 'tiny-havoc-tips';
type Tip = 'mine' | 'comet';
const TEXT: Record<Tip, Text> = {
  mine: 'Your mine is safe for you. Whoever follows is not!',
  comet: 'Your turbo burns: drive into rivals!',
};

function load(): Partial<Record<Tip, number>> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Record<Tip, number>>;
  } catch {
    return {};
  }
}
const seen = load();
let left = 0; // seconds
let mines = 0; // of the player on the road in the last frame
let told = false; // the tip of this race

function say(text: string): void {
  el('#lesson').textContent = text;
  el('#lesson').classList.remove('hidden');
  left = LONG;
}
function tip(id: Tip): void {
  if ((seen[id] ?? 0) >= TIMES) return;
  seen[id] = (seen[id] ?? 0) + 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {
    // Shown again next time.
  }
  say(t(TEXT[id]));
}

export function updateTips(player: Racer, dt: number): void {
  if (!told && state.mode !== 'ghost' && player.spec.action === 'turbo') tip('comet');
  told = true;
  const now = flying().filter(({ kind, owner }) => kind === 'mine' && owner === player).length;
  if (now > mines) tip('mine');
  mines = now;
  if (state.news) say(state.news);
  state.news = '';
  if (left <= 0) return;
  left -= dt;
  if (left <= 0) el('#lesson').classList.add('hidden');
}
export function clearTips(): void {
  [left, mines, told, state.news] = [0, 0, false, ''];
  el('#lesson').classList.add('hidden');
}
