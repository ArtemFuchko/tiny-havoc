import type { Events } from './statsEvents';
import { daysNow, keepDay } from './statsDays';

// Tells the own server what happens in the game, so that it can be made better. Imports nothing of the game, so everything may call `note`.
// Without VITE_STATS_URL at build time nothing is counted, kept or sent. When the network fails the numbers are lost and the game goes on.
const SERVER = ((import.meta.env?.VITE_STATS_URL as string | undefined) ?? '').replace(/\/+$/, '');
export const counting = SERVER !== '';
const MANY = 20; // so many notes do not wait for the next pulse

/** A number for one play. It lives in the memory only and is gone with the page. */
const chance = (): string => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('');
const device = !counting || !matchMedia('(pointer: coarse)').matches ? 'computer' : Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet';
const telegram = counting && ('TelegramWebviewProxy' in window || location.hash.includes('tgWebApp'));

let who: { nick?: string; own?: string } = {};
/** From now on the numbers carry the name that the game has made, and the one that the player has chosen, see `garage/nick`. */
export const signAs = (nick: string, own: string): void => void (who = { nick, own: own || undefined });

let play = { id: '', days: { met: '', day: -1, first: false } };
let notes: [keyof Events, Events[keyof Events]][] = [];

export function newPlay(): void {
  play = { id: chance(), days: daysNow() };
}
/** The player has seen the menu, from now on this play counts. */
export const playBegins = (): void => keepDay(play.days);

export function note<K extends keyof Events>(what: K, about: Events[K]): void {
  if (!counting) return;
  notes.push([what, about]);
  if (notes.length >= MANY) send();
}

/** Sends what has gathered. A beacon also arrives when the page is being closed. */
export function send(): void {
  if (!counting || !notes.length) return;
  if (!play.id) newPlay();
  const body = JSON.stringify({ play: play.id, ...play.days, lang: document.documentElement.lang, device, telegram, ...who, notes });
  notes = [];
  try {
    if (navigator.sendBeacon(`${SERVER}/in`, body)) return;
  } catch {
    // Not known here or not allowed, the usual way is left.
  }
  void fetch(`${SERVER}/in`, { method: 'POST', body, mode: 'no-cors', keepalive: true }).catch(() => undefined);
}
