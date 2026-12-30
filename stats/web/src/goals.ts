import { exact, megabytes, minutes, seconds } from './format';
import type { Main, Num } from './types';

// What CrazyGames calls strong, see stats/METRICS.md. The numbers are theirs, `close` is ours: two thirds of the way.
export type State = 'good' | 'close' | 'far' | 'none';
export interface Goal {
  id: 'seconds' | 'd1' | 'conversion' | 'loadMs' | 'size';
  name: string;
  theirs: string; // how it is called in their panel
  need: number;
  less?: boolean; // the smaller the better
  goal: string;
  how: string;
  show: (n: Num) => string;
}
export const GOALS: readonly Goal[] = [
  { id: 'seconds', name: 'Середній час гри', theirs: 'Average play time', need: 600, goal: 'сильна гра: від 10 хв', show: minutes,
    how: 'Скільки в середньому триває одна гра: від появи меню до закриття сторінки. Час на іншій вкладці не рахується.' },
  { id: 'd1', name: 'Повернулись наступного дня', theirs: 'D1 retention', need: 0.1, goal: 'сильна гра: 10-15 %', show: exact,
    how: 'Скільки з нових гравців грали ще раз рівно наступного дня. Нові гравці, чий наступний день ще не скінчився, поки не рахуються.' },
  { id: 'conversion', name: 'Дограли до хвилини', theirs: 'Gameplay conversion', need: 0.8, goal: 'найкращі ігри: від 80 %', show: exact,
    how: 'Скільки з тих, у кого почалось завантаження, грали щонайменше хвилину. CrazyGames рахує від відкриття своєї сторінки, тому в них число трохи менше.' },
  { id: 'loadMs', name: 'Завантаження до меню', theirs: 'Load time', need: 10_000, less: true, goal: 'треба: до 10 с', show: seconds,
    how: 'Половина гравців чекає менше, половина більше.' },
  { id: 'size', name: 'Вага до меню', theirs: 'Build size', need: 20, less: true, goal: 'радять: до 20 МБ', show: megabytes,
    how: 'Усі файли, які гра бере до появи меню, разом із тими, що вже лежали в браузері.' },
];
export function stateOf({ need, less }: Goal, have: Num): State {
  if (have === null) return 'none';
  if (less ? have <= need : have >= need) return 'good';
  return (less ? have <= need * 1.5 : have >= need / 1.5) ? 'close' : 'far';
}
export const goalOf = (id: keyof Main): Goal | undefined => GOALS.find((goal) => goal.id === id);
