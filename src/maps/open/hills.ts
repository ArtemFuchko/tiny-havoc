import { smooth } from '../rings';
import { plan, pointAt } from '../track';

// The hill an avalanche comes from.
const [ASIDE, WIDE, HIGH] = [104, 84, 74]; // metres from the middle of the road, around its top, over the ground
export function hillTop(): { x: number; z: number; y: number } | null {
  const { slide, theme } = plan;
  if (!slide || theme !== 'winter') return null; // elsewhere a truck brings it
  const { x, y, z, tx, tz } = pointAt(slide.at - 8);
  return { x: x - tz * slide.side * ASIDE, y, z: z + tx * slide.side * ASIDE };
}
/** Metres this place is higher because of the hill. */
export function hillAt(x: number, z: number): number {
  const top = hillTop();
  return top ? HIGH * smooth(1 - Math.hypot(x - top.x, z - top.z) / WIDE) : 0;
}
