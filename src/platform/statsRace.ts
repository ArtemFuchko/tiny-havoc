import { career } from '../career/store';
import { goalsOf, medalsOf } from '../career/medals';
import { WORLDS, worldOpen } from '../career/worlds';
import { quality } from '../core/quality';
import { renderer } from '../core/renderer';
import { standings, state } from '../core/state';
import type { ModeId, Racer } from '../core/types';
import { RACE, plan } from '../maps/track';
import { note, send } from './stats';
import type { Drive } from './statsEvents';

// Looks at the shared state of the race once in a frame and tells what has happened: it began, somebody arrived or left. The race itself knows nothing about it.
interface Watched { racer: Racer; drive: Drive; mode: ModeId; whole: number; before: Before; done: boolean }
interface Before { medals: readonly boolean[]; worlds: readonly string[]; gifts: number }
const SLOW = 1 / 32;
const PAUSE = 0.25; // seconds: such a long frame is a pause or another tab
let race: Watched | null = null;
let frames = { time: 0, all: 0, slow: 0 };
let clock = 0; // of the race, it stands still behind the pause

const openWorlds = (): string[] => WORLDS.filter(worldOpen).map(({ id }) => id);
const metres = (car: Racer): number => Math.max(0, Math.round(car.progress));
/** How far the player is right now, nothing outside of a race. */
export const metreNow = (): { metre?: number } => (race && !race.done ? { metre: metres(race.racer) } : {});

function begin(racer: Racer, since: number): void {
  const { mode } = state;
  const drive: Drive = { n: career.races + 1, track: plan.name, mode, car: racer.spec.name };
  race = { racer, drive, mode, whole: RACE, before: { medals: medalsOf(drive.car, drive.track, mode), worlds: openWorlds(), gifts: career.gifts.length }, done: false };
  frames = { time: 0, all: 0, slow: 0 };
  note('race', { ...drive, since });
}

function tellPicture(): void {
  if (frames.time < 5) return; // too short to say anything
  note('picture', { fps: Math.round(frames.all / frames.time), slow: Math.round((frames.slow / frames.all) * 100), quality: quality(), pixels: renderer.getPixelRatio() });
}

/** The race has been counted already, so new medals, worlds and presents are there. */
function arrive({ racer, drive, mode, before }: Watched): void {
  note('finish', { ...drive, place: mode === 'ghost' ? 0 : standings().indexOf(racer) + 1, hits: racer.hits, s: Math.round(racer.time) }); // the ghost drives alone, without a place
  const goals = goalsOf(plan, mode, drive.car);
  medalsOf(drive.car, drive.track, mode).forEach((won, i) => won && !before.medals[i] && note('medal', { ...drive, goal: goals[i]?.icon ?? '' }));
  for (const id of openWorlds()) if (!before.worlds.includes(id)) note('world', { id });
  if (career.gifts.length > before.gifts) note('gift', { n: career.gifts.length - before.gifts });
  tellPicture();
  send();
}

/** The player has gone before the finish: to the menu, to a new start, or the page is being closed. */
export function leaveRace(): void {
  if (race && !race.done) {
    const metre = metres(race.racer);
    note('leave', { ...race.drive, metre, way: Math.min(100, Math.round((metre / race.whole) * 100)), s: Math.round(state.elapsed) });
    tellPicture();
  }
  race = null;
}

export function lookAtRace(real: number, since: number): void {
  const racer = state.running ? state.player : null;
  if (racer !== (race?.racer ?? null)) {
    leaveRace();
    if (racer) begin(racer, since);
  }
  if (!race || race.done) return;
  if (race.racer.finished) {
    race.done = true;
    arrive(race);
  } else if (state.elapsed !== clock && real < PAUSE) {
    frames.time += real;
    frames.all++;
    if (real > SLOW) frames.slow++;
  }
  clock = state.elapsed;
}
