import type { Mood } from '../core/renderer';
import type { Heaven } from './open/heaven';
import { JUNGLE_AIRS } from './jungle/airs';
import type { TrackPlan } from './plan';
import type { Flakes } from './winter/weather';
import { WINTER_AIRS } from './winter/airs';
import { YARD_AIRS } from './yard/airs';

// Every track has an hour and a weather of its own, so one knows at a glance where one is.
export interface Air {
  mood: Mood;
  heaven: Heaven;
  flakes?: Partial<Flakes>;
  aurora?: readonly string[];
  rain?: number; // how hard, 0 to 1; it also runs down the glass
  later?: Pick<Air, 'mood' | 'heaven'>; // what comes between two laps, after an avalanche or a load of earth
}
const AIRS: Record<NonNullable<TrackPlan['air']>, Air> = { ...WINTER_AIRS, ...YARD_AIRS, ...JUNGLE_AIRS };
const USUAL: Record<TrackPlan['theme'], Air> = { winter: WINTER_AIRS.night, yard: YARD_AIRS.day, jungle: JUNGLE_AIRS.morning };
export const airOf = ({ air, theme }: TrackPlan): Air => (air ? AIRS[air] : USUAL[theme]);
