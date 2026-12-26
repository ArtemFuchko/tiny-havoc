import type { TrackPlan } from '../plan';
import { BLIZZARD } from './blizzard';
import { GIFTS } from './gifts';
import { LOOPS } from './loops';
import { RIVERS } from './rivers';
import { SNOW } from './snow';

/** The five tracks of the winter world, all wide and fast with ways to choose from: four sprints and a cup over two laps. */
export const WINTER: readonly TrackPlan[] = [SNOW, RIVERS, GIFTS, LOOPS, BLIZZARD];
