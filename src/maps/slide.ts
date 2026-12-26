import type { TrackPlan } from './plan';

// An avalanche at the end of the first lap: from then on a heap of snow lies in the middle of the road, and its front is a ramp. The race decides when (`modes/avalanche`), pure state.
export interface Slide { at: number; half: number; ramp: number; lift: number; side: 1 | -1 } // `at` is the edge of the ramp, `side` where the hill is, 1 on the right
/** `since` seconds after it broke loose; the heap is there when it is `DOWN` old. */
export const avalanche = { since: -1 };
export const DOWN = 2.1;
export const heapThere = (): boolean => avalanche.since >= DOWN;

/** What the heap adds to the road here. */
export function heapAt({ slide }: TrackPlan, metres: number, offset: number): { up: number; steep: number; hole: boolean } | null {
  if (!slide || !heapThere() || Math.abs(offset) > slide.half) return null;
  const share = (metres - slide.at) / slide.ramp + 1;
  return share <= 0 || share > 1 ? null : { up: slide.lift * share ** 2, steep: (2 * slide.lift * share) / slide.ramp, hole: false };
}
