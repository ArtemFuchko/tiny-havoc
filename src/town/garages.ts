import { spot, type Place, type PropName } from '../maps/kit';
import { LIFT, type Lot } from './layout';
import { GARAGE, PARKING, gateOf, liftOf, piecesOf, type Placed } from './places';
import { STAGES, fenceLevel, landOf, stageOf, topStands } from './plots';
import { thingOf } from './things';
import { topOf, topSpot } from './tops';
import { townNow } from './which';

// Which models make a garage, its fence and the things around it, and where they stand in the town. Pure data.
const WHITE = new Set(['Cute', 'Drifter', 'Speedster']); // cars with white fences
const KINDS = STAGES.map(({ id }) => id);
export const partOf = (car: string, kind: string): PropName => `${car.toLowerCase()}_${kind}` as PropName;

export const placeOf = ({ car, x, z }: Lot, placed: Placed): Place =>
  spot(x + placed.x, LIFT + 0.02 + liftOf(placed, stageOf(car)), z + placed.z, thingOf(placed.id)?.size ?? 1, placed.turn * 90);

export interface Part { name: PropName; kind: string; place: Place }
/** The parts of a garage that have been built, seen from its middle. In winter thick snow lies on the roof. */
export function partsOf(car: string): Part[] {
  const parts: Part[] = KINDS.slice(0, stageOf(car)).map((kind) => ({ name: partOf(car, kind), kind, place: spot(0, 0, 0, 1) }));
  if (townNow() === 'winter' && stageOf(car) === STAGES.length) parts.push({ name: `snow_${car.toLowerCase()}` as PropName, kind: 'roof', place: spot(0, 0, 0, 1) });
  if (!topStands(car)) return parts;
  const { x, y, z } = topSpot(car);
  return [...parts, { name: topOf(car).id, kind: 'roof', place: spot(x - GARAGE.x, y, z - GARAGE.z, 1) }];
}

/** The fence of a plot, as good as it has become: a simple one, the one of the car, the same with a gate and something on its posts. */
export function fenceOf({ car, x, z }: Lot): { name: PropName; place: Place }[] {
  const level = fenceLevel(car);
  const own = (kind: 'f' | 'h' | 'g'): PropName => `${kind}_${car.toLowerCase()}` as PropName;
  const names: PropName[] = !stageOf(car) ? [] : level > 1 ? [own('f'), own('h')] : [level ? own('f') : WHITE.has(car) ? 'whitefence' : 'woodfence'];
  const pieces = names.flatMap((name) => piecesOf(landOf(car)).map((piece) => ({ name, place: spot(x + piece.x, LIFT, z + piece.z, 1, piece.turn * 90) })));
  return level > 1 ? [...pieces, { name: own('g'), place: spot(x + gateOf(landOf(car)).x, LIFT, z + PARKING.z, 1) }] : pieces;
}
