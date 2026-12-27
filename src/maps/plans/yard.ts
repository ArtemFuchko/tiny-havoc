import type { TrackPlan } from '../plan';
import { ALLEY } from './alley';
import { PIT } from './pit';
import { RUST } from './rust';
import { SCRAP } from './scrap';
import { WRENCH } from './wrench';

/** The five tracks around the car repair shop, all wide and fast with ways to choose from: four sprints and a final over two laps. */
export const YARD: readonly TrackPlan[] = [ALLEY, SCRAP, RUST, PIT, WRENCH];
