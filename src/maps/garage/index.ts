import { buildRails, buildRoad } from '../road';
import { buildPlanks } from '../shortcuts';
import { plan } from '../track';
import { buildDeck } from './deck';
import { buildRoom } from './room';
import { metalRoad, woodRoad } from './surfaces';

/** Toy track on workbenches in a car repair shop. */
export function buildGarage(): void {
  buildRoom();
  buildRoad({ wood: woodRoad, metal: metalRoad });
  buildRails('#d79a22', '#4c4a55');
  buildDeck();
  plan.shortcuts.forEach(({ kind }, i) => kind !== 'pipe' && buildPlanks(i + 1));
}
