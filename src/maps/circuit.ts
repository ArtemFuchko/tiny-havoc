import { buildGantry } from './gantry';
import { buildRoad } from './road';
import { buildScenery } from './scenery';
import { buildSky } from './sky';

/** Puts the whole raceway together. */
export function buildCircuit(): void {
  buildSky();
  buildRoad();
  buildGantry();
  buildScenery();
}
