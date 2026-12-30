import { state } from '../core/state';
import type { Racer } from '../core/types';
import { t, type Text } from '../i18n';
import { keep, recallAs } from '../platform/keep';
import { aimsBack } from '../weapons/abilities';
import { flying } from '../weapons/projectiles';
import { el } from './dom';

// One short line at the top edge: what a button has just done when that is hard to see, a few times only, and news from behind the player.
const TIMES = 3; // so often a tip is shown in this browser
const LONG = 2.6; // seconds
const QUIET = 6; // seconds after the start, there everybody is close together
const KEY = 'tiny-havoc-tips';
type Tip = 'mine' | 'comet' | 'back';
const TEXT: Record<Tip, Text> = {
  mine: 'Your mine is safe for you. Whoever follows is not!',
  comet: 'Your turbo burns: drive into rivals!',
  back: 'Nobody in front? Your shot flies back!',
};

const seen = recallAs<Partial<Record<Tip, number>>>(KEY, {});
let left = 0; // seconds
let mines = 0; // of the player on the road in the last frame
let told = false; // the tip of this race
let led = false; // there was a moment to shoot back in this race

function say(text: string): void {
  el('#lesson').textContent = text;
  el('#lesson').classList.remove('hidden');
  left = LONG;
}
function tip(id: Tip): void {
  if ((seen[id] ?? 0) >= TIMES) return;
  seen[id] = (seen[id] ?? 0) + 1;
  keep(KEY, seen);
  say(t(TEXT[id]));
}

export function updateTips(player: Racer, dt: number): void {
  if (!told && state.mode !== 'ghost' && player.spec.action === 'turbo') tip('comet');
  told = true;
  const now = flying().filter(({ kind, owner }) => kind === 'mine' && owner === player).length;
  if (now > mines) tip('mine');
  mines = now;
  const leads = aimsBack(player);
  if (leads && !led && state.elapsed > QUIET) tip('back');
  led ||= leads;
  if (state.news) say(state.news);
  state.news = '';
  if (left <= 0) return;
  left -= dt;
  if (left <= 0) el('#lesson').classList.add('hidden');
}
export function clearTips(): void {
  [left, mines, told, led, state.news] = [0, 0, false, false, ''];
  el('#lesson').classList.add('hidden');
}
