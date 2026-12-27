import type { ModeId } from '../core/types';
import { t } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import { SPECS, speedOf } from '../vehicles/specs';

// Three medals for every car, track and mode. The numbers come from races of bots: about every second one gets there.
export interface Result { place: number; hits: number; crates: number; time: number }
export interface Goal { icon: 'cup' | 'target' | 'crate' | 'clock'; text: string; need: number; have: (r: Result) => number; met: (r: Result) => boolean }

type Book = Record<string, Record<string, Partial<Record<ModeId, number>>>>; // car, track, mode: one bit per medal
const KEY = 'tiny-havoc-medals';
function load(): Book {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Book;
  } catch {
    return {};
  }
}
const book = load();

const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;
const win = (): Goal => ({ icon: 'cup', text: t('First place'), need: 1, have: (r) => (r.place === 1 ? 1 : 0), met: (r) => r.place === 1 });
const hits = (need: number): Goal => ({ icon: 'target', text: t('{n} hit|{n} hits', { n: need }), need, have: (r) => r.hits, met: (r) => r.hits >= need });
const crates = (need: number): Goal => ({ icon: 'crate', text: t('{n} crate|{n} crates', { n: need }), need, have: (r) => r.crates, met: (r) => r.crates >= need });
const time = (need: number): Goal => ({ icon: 'clock', text: t('Under {time}', { time: clock(need) }), need, have: (r) => r.time, met: (r) => r.place > 0 && r.time <= need });

const EASY = 1.02; // times `par`: the first one opens the next mode, so a beginner has to reach it
const PERFECT = 1.01; // times `ace`: three quarters of what all bends together can give
/** A clean drive, half of the inside of every bend, nearly the best line there is. */
const ghostTimes = ({ par = 60, ace = par * 0.955 }: TrackPlan): readonly number[] => [par * EASY, (par + ace) / 2, ace * PERFECT];
const USUAL_SPEED = 222; // of the car those times are for

export function goalsOf(plan: TrackPlan, mode: ModeId, car: string): readonly Goal[] {
  const spec = SPECS.find(({ name }) => name === car);
  const speed = spec ? speedOf(spec, plan.pace ?? 1) : USUAL_SPEED;
  if (mode === 'ghost') return ghostTimes(plan).map((seconds) => time(Math.round((seconds * USUAL_SPEED * 10) / speed) / 10));
  if (plan.crates) {
    const [race, hunt, knockout] = plan.crates;
    return mode === 'hunt' ? [win(), hits(6), crates(hunt)] : mode === 'knockout' ? [win(), hits(3), crates(knockout)] : [win(), hits(3), crates(race)];
  }
  if (mode === 'hunt') return [win(), hits(7), crates(6)];
  if (mode === 'knockout') return [win(), hits(4), crates(7)];
  return plan.laps > 1 ? [win(), hits(6), crates(12)] : [win(), hits(4), crates(8)];
}

export const medalsOf = (car: string, track: string, mode: ModeId): readonly boolean[] => {
  const bits = book[car]?.[track]?.[mode] ?? 0;
  return [1, 2, 4].map((bit) => (bits & bit) > 0);
};
/** Which ghost a player is used to: 0 the easiest, 2 the best. One drive of a kind is enough, with any car on any track. */
export function ghostLevel(): number {
  const all = Object.values(book).flatMap((tracks) => Object.values(tracks).map((modes) => modes.ghost ?? 0));
  return [4, 2].reduce((level, bit, i) => Math.max(level, all.some((bits) => bits & bit) ? 2 - i : 0), 0);
}
export const tookPart = (track: string): boolean => Object.values(book).some((tracks) => tracks[track]);
export const allMedals = (): number => Object.values(book).reduce((sum, tracks) => sum + Object.values(tracks).reduce((n, modes) => n + Object.values(modes).reduce((k, bits) => k + [1, 2, 4].filter((b) => bits & b).length, 0), 0), 0);

/** Writes the medals of a finished race down and returns the new ones. */
export function giveMedals(car: string, plan: TrackPlan, mode: ModeId, result: Result): readonly boolean[] {
  const before = medalsOf(car, plan.name, mode);
  const fresh = goalsOf(plan, mode, car).map((goal, i) => !before[i] && goal.met(result));
  const tracks = (book[car] ??= {});
  const modes = (tracks[plan.name] ??= {});
  modes[mode] = [...before.keys()].reduce((bits, i) => bits | (before[i] || fresh[i] ? 1 << i : 0), 0);
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {
    // Not saved, still counts until the page is closed.
  }
  return fresh;
}
