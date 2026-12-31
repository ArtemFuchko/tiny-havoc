import { clamp } from '../core/math';
import { pace } from '../core/pace';
import type { Racer } from '../core/types';

// Right behind another car the air pulls along: a little faster, for everybody. That brings whoever chases closer again.
const FROM = 4; // metres between the middles of two cars
const TO = 26; // at the usual pace
const WIDE = 2.4; // metres aside
const BUILDS = 1.6; // per second
const FADES = 1.1; // it lasts long enough to pull out and pass
/** Share of the top speed it adds at most. */
export const PULL = 0.035;

type Lead = Pick<Racer, 'progress' | 'offset' | 'route' | 'speed'>;
/** `others` are the cars in front, also things that are no racers. */
export function updateDraft(car: Racer, others: readonly Lead[], dt: number): void {
  const behind = !car.air && car.speed > 20 && others.some((lead) => {
    const gap = lead.progress - car.progress;
    return lead !== car && lead.route === car.route && lead.speed > 20 && gap > FROM && gap < TO * pace.now && Math.abs(lead.offset - car.offset) < WIDE;
  });
  car.draft = clamp(car.draft + (behind ? BUILDS : -FADES) * dt, 0, 1);
}

// Whoever drives first cuts the air for all the others: far behind him everybody is a little faster, a player too. So nobody gets away for good and nobody is left behind for good.
const [NEAR, DISTANT] = [12, 40]; // metres at the usual pace: from here on it helps, and here it helps most
/** Share of the top speed it adds at most. */
export const WAKE = 0.05;
export const wakeOf = (car: Lead, first: Lead | undefined): number => (first ? clamp(((first.progress - car.progress) / pace.now - NEAR) / (DISTANT - NEAR), 0, 1) : 0);
