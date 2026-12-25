import { buildRails, buildRoad } from '../road';
import { buildDeck, pipePart } from './deck';
import { buildProps } from './props';
import { buildRoom } from './room';
import { metalRoad, woodRoad } from './surfaces';

/** Toy track on workbenches in a car repair shop. */
export function buildGarage(): Promise<void> {
  buildRoom();
  buildRoad({ wood: woodRoad, metal: metalRoad });
  buildRails('#d79a22', '#4c4a55', pipePart);
  buildDeck();
  return buildProps();
}
