import type { TrackPlan } from '../plan';
import { COCONUT } from './coconut';
import { ELEPHANT } from './elephant';
import { MONKEY_TOLL } from './monkey';
import { MUSHROOM } from './mushroom';
import { SERPENT } from './serpent';

/** The five tracks through a flower bed that has become a jungle: four sprints and a final over two laps. */
export const JUNGLE: readonly TrackPlan[] = [MUSHROOM, MONKEY_TOLL, COCONUT, ELEPHANT, SERPENT];
