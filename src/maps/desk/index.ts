import { loadProps } from '../kit';
import { DESK } from '../plans/desk';
import { era } from '../world';
import { buildOwn, layRoad, lend } from './own';
import { buildProps } from './props';
import { buildRoom } from './room';

/** A pupil's desk on a sunny day: books are cliffs, a drawer is a canyon. The first track fills one corner, the rest belongs to the player. */
export async function buildDesk(): Promise<void> {
  buildRoom();
  lend(DESK, layRoad);
  const here = era();
  const props = await loadProps(['books', 'desk', 'school', 'case']);
  if (era() !== here) return; // the player has already left for another map
  lend(DESK, () => buildProps(props));
  buildOwn(props);
}
