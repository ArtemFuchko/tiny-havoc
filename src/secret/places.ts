import type { ModeId } from '../core/types';
import type { TrackPlan } from '../maps/plan';
import { worldOf } from '../career/worlds';

// A secret of every world with a golden animal. Every car has one track and one mode there where somebody waits, the same for all players and for good.
// The list is not here on purpose, only what it leaves behind when it is hashed: whoever reads the code by accident learns nothing. Do not write it into comments, tests or messages.
const SALT = 'ww3atnf289ne4rnp55';
const PLACES = new Set(['21cak87u5d', '1p2rzd5j409', 'yd9rx469ic', '1gnz1520xmp', 'gpmfl51u80', '5hgr0ycfsu', 'b6f6p225kp', 'rt4sgyhx8s',
  '1ax2g6e0o0r', '2xfgqeekab', '2d4wrhal4ug', '2g2me7700ik', '2cy77ufbhy6', '1k6sx709wwc', '174g0we6z5z', '1mnacnvr8r0',
  '18w7fs2xt8d', '25xpb1zerwq', 'ferfrmqeuw', '1o2e9vlq0p3', '1qh09wgx4fl', '2b7m445xou5', '2708f1an5mn', 'xkeq74yaar']);
const TRACKS = new Set(['cfz3oz055a', '1njgvsvzww7', 'ms531bcy37', 'fqjjn1p1fr', '18jrourxm69', '14poj3gstni', 'nwod7u8nrl', '24x4jbj7n8l',
  'pmdmwgb6ur', 'ln19b6hzat', 's054qfiumx', '1wazp2p1e78', '23mlxfmkjwx', '1xz9j0ocrvf', 'kxs6s89dqh', '2a5bt6x08u6',
  'z4ou20plv5', '127zmmzngng', '18fyubrc0w3', 'ayh7ij9f0w', '1cy4p9gmgjn', '138budq43gf', 'ig60fcv9nk', 'fh0c3qttnf']);

/** A short number for a text (cyrb53). */
function hash(text: string): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

const key = (car: string, { name }: TrackPlan, plan = ''): string => [SALT, plan, car, name].join('|');
/** Is this the right track for the car, whatever the mode? */
export const isNear = (car: string, track: TrackPlan): boolean => TRACKS.has(hash(key(car, track, worldOf(track)?.id)));
/** The right track and the right mode. */
export const isHere = (car: string, track: TrackPlan, mode: ModeId): boolean => PLACES.has(hash(`${key(car, track, worldOf(track)?.id)}|${mode}`));
