import { ofPlayer } from './player';

// How the statistics know that somebody has come back, without knowing who. The browser keeps two dates and never tells a name or a number:
// only the day of the first play and which day since then it is. Everybody who began on the same day looks the same.
export interface Days { met: string; day: number; first: boolean } // day: 0 on the first one, -1 when the browser keeps nothing; first: no play yet today

const KEY = ofPlayer('tiny-havoc-days');
const DAY = 86_400_000;
const today = (): string => new Date().toISOString().slice(0, 10); // the server counts its days by the same clock

export function daysNow(): Days {
  try {
    const { met = today(), last = '' } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as { met?: string; last?: string };
    const day = Math.round((Date.parse(today()) - Date.parse(met)) / DAY);
    return day >= 0 ? { met, day, first: last !== today() } : { met: today(), day: 0, first: true };
  } catch {
    return { met: '', day: -1, first: false };
  }
}

/** Only a play counts, not a page that was closed while it was loading. */
export function keepDay({ met, day }: Days): void {
  if (day < 0) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ met, last: today() }));
  } catch {
    // Not kept: tomorrow this will be a new player.
  }
}
