import { WORLDS } from '../career/worlds';
import { CHROME_PAINT, EMERALD_PAINT, GOLD_PAINT, PAINTS, type Look } from '../garage/profile';
import { stickerOf, type StickerId } from '../garage/stickers';
import type { TrackPlan } from '../maps/plan';
import { SPECS } from '../vehicles/specs';
import { packDrive, unpackDrive, type Drive } from './drive';

// A friend sends his drive in a link: his car, its look, the track and every move. No server knows of it, everything stands in the link itself.
export interface Duel { car: string; track: TrackPlan; name: string; look: Look; drive: Drive }
const EDITION = '1';
const GAP = '~'; // needs no code in an address
export const NAME = 12; // letters that a player can type
const LONGEST_NAME = 20; // of an account on CrazyGames
const [SHORTEST, LONGEST] = [20, 300]; // seconds of a drive that can be true

const cleaned = (name: string, long: number): string => Array.from(name.normalize().replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim()).slice(0, long).join('');
export const cleanName = (name: string): string => cleaned(name, NAME);

/** Road and all: a drive over a road that has been drawn anew since then fits nowhere. */
const PLACES = new Map(WORLDS.flatMap(({ id, tracks }) => tracks.map((track, i): [string, TrackPlan] => [`${id}${i + 1}-${track.road ?? 0}`, track])));
const placeOf = (track: TrackPlan): string => [...PLACES].find(([, plan]) => plan === track)?.[0] ?? '';

export function packDuel({ car, track, name, look, drive }: Duel): string {
  return [EDITION, car, placeOf(track), name, look.paint?.slice(1) ?? '', look.hood ?? '', look.doors ?? '', packDrive(drive)].map(encodeURIComponent).join(GAP);
}

const COLOURS: readonly string[] = [...PAINTS, GOLD_PAINT, CHROME_PAINT, EMERALD_PAINT];
const sticker = (id = ''): StickerId | null => (stickerOf(id as StickerId) ? (id as StickerId) : null);

/** Links come from anywhere: whatever is not known here is left out, and a broken one is no duel at all. */
export function unpackDuel(text: string): Duel | null {
  try {
    const [edition, car = '', place = '', name = '', paint = '', hood, doors, moves = ''] = text.split(GAP).map(decodeURIComponent);
    const track = PLACES.get(place);
    const drive = unpackDrive(moves);
    if (edition !== EDITION || !track || !drive || !SPECS.some((spec) => spec.name === car) || drive.time < SHORTEST || drive.time > LONGEST) return null;
    const look: Look = { hood: sticker(hood), doors: sticker(doors) };
    if (COLOURS.includes(`#${paint}`)) look.paint = `#${paint}`;
    return { car, track, name: cleaned(name, LONGEST_NAME), look, drive };
  } catch {
    return null;
  }
}

let now: Duel | null = null;
/** The duel that is being driven; it ends when the player goes somewhere else. */
export const duelNow = (): Duel | null => now;
export const setDuel = (duel: Duel | null): void => void (now = duel);
