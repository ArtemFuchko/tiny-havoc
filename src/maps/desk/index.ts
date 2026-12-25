import { buildRoad } from '../road';
import { buildDeck } from './deck';
import { buildProps } from './props';
import { buildRoom } from './room';
import { cuttingMat, paperMargin, paperSheet } from './surfaces';

/** A pupil's desk on a sunny day: books are cliffs, a drawer is a canyon. */
export function buildDesk(): Promise<void> {
  buildRoom();
  buildRoad({ asphalt: paperSheet, mat: cuttingMat, curb: paperMargin });
  buildDeck();
  return buildProps();
}
