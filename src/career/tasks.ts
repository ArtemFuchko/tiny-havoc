import type { ModeId } from '../core/types';
import { t, type Text } from '../i18n';
import { SPECS } from '../vehicles/specs';
import { WINTER } from '../maps/plans/winter';
import { career, saveCareer } from './store';

// Three tasks a day, the same for everybody: an easy one, one about driving and one about fighting.
/** What the player did in one race. */
export interface Deeds { car: string; map: string; mode: ModeId; own: boolean; place: number; hits: number; spins: number; supers: number; crates: number; jumps: number; shortcuts: number }
export interface Task { id: string; text: string; goal: number; counts: (deeds: Deeds) => number }
const yes = (is: boolean): number => (is ? 1 : 0);

export const TASK_COINS = 60;
export const WINS_FOR_BOX = 3;

const MAPS = WINTER.map(({ name }) => name);
const EASY: readonly ((dice: number) => Task)[] = [
  () => ({ id: 'races', text: t('Finish 4 races'), goal: 4, counts: () => 1 }),
  () => ({ id: 'cars', text: t('Race with 3 different cars'), goal: 3, counts: ({ car }) => yes(!career.cars.includes(car)) }),
  (dice) => {
    const map = MAPS[dice % MAPS.length] as string;
    return { id: `map-${map}`, text: t('Race on {track} twice', { track: t(map as Text) }), goal: 2, counts: (d) => yes(d.map === map) };
  },
  (dice) => {
    const car = SPECS[dice % SPECS.length]?.name ?? '';
    return { id: `car-${car}`, text: t('Finish in the top 5 with {car}', { car }), goal: 1, counts: (d) => yes(d.car === car && d.place <= 5) };
  },
];
const DRIVING = (): readonly Task[] => [
  { id: 'win', text: t('Win a race'), goal: 1, counts: ({ place }) => yes(place === 1) },
  { id: 'podium', text: t('Finish in the top 3 twice'), goal: 2, counts: ({ place }) => yes(place <= 3) },
  { id: 'clean', text: t('Finish a race without a spin'), goal: 1, counts: ({ spins }) => yes(spins === 0) },
  { id: 'jumps', text: t('Land 10 jumps'), goal: 10, counts: ({ jumps }) => jumps },
  { id: 'modes', text: t('Finish a hunt, a knockout or a ghost race'), goal: 1, counts: ({ mode }) => yes(mode !== 'race') },
];
const FIGHTING = (): readonly Task[] => [
  { id: 'hits', text: t('Hit rivals 10 times'), goal: 10, counts: ({ hits }) => hits },
  { id: 'supers', text: t('Use your super 5 times'), goal: 5, counts: ({ supers }) => supers },
  { id: 'crates', text: t('Collect 12 crates'), goal: 12, counts: ({ crates }) => crates },
  { id: 'five', text: t('Hit rivals 4 times in one race'), goal: 1, counts: ({ hits }) => yes(hits >= 4) },
];

export const today = (): string => new Date().toLocaleDateString('sv'); // 2026-12-25
/** The same number for everybody on the same day. */
export function diceOf(text: string): number {
  let n = 2166136261;
  for (const letter of text) n = Math.imul(n ^ letter.charCodeAt(0), 16777619) >>> 0;
  return (n ^ (n >>> 15)) >>> 0;
}

export function tasksOf(day = today()): readonly Task[] {
  const pick = <T>(list: readonly T[], what: string): T => list[diceOf(day + what) % list.length] as T;
  return [pick(EASY, 'easy')(diceOf(`${day}more`)), pick(DRIVING(), 'driving'), pick(FIGHTING(), 'fighting')];
}

/** Yesterday's progress is over. */
export function turnPage(): void {
  if (career.day === today()) return;
  Object.assign(career, { day: today(), done: {}, cars: [] });
  saveCareer();
}
export function progress(task: Task): number {
  turnPage();
  return Math.min(task.goal, career.done[task.id] ?? 0);
}
export const hoursLeft = (): number => {
  const now = new Date();
  return Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 3_600_000);
};

export interface News { finished: Task[]; allDone: boolean; winBox: boolean }
/** Counts a finished race. All three tasks give a box, every third win gives one too. */
export function countRace(deeds: Deeds): News {
  turnPage();
  const tasks = tasksOf();
  const open = tasks.filter((t) => progress(t) < t.goal);
  for (const task of open) career.done[task.id] = progress(task) + task.counts(deeds);
  if (!career.cars.includes(deeds.car)) career.cars.push(deeds.car);
  const finished = open.filter((t) => progress(t) >= t.goal);
  const allDone = finished.length > 0 && tasks.every((t) => progress(t) >= t.goal);
  if (deeds.place === 1) career.wins++;
  const winBox = career.wins >= WINS_FOR_BOX;
  if (winBox) career.wins = 0;
  career.boxes += yes(allDone) + yes(winBox);
  saveCareer();
  return { finished, allDone, winBox };
}
