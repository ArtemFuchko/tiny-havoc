import type { TrackPlan } from '../plan';
import { STADIUM } from './stadium';

const HEIGHTS: Readonly<Record<number, number>> = { 9: 4, 10: 7, 11: 8, 12: 8, 13: 7, 14: 4 };

/** Test track for heights, jumps and shortcuts, opened with `?track=proving`. Players never see it. */
export const PROVING: TrackPlan = {
  name: 'Proving ground',
  color: '#888888',
  laps: 4,
  theme: 'stadium',
  dirt: 'mud',
  layout: STADIUM.layout.map(([x, z], i) => [x, z, HEIGHTS[i] ?? 0]),
  jumps: [{ at: 95, gap: 20 }, { at: 455, gap: 24 }],
  shortcuts: [{ kind: 'planks', layout: [[128, 52, 3], [112, 34, 4.5], [84, 24, 6], [52, 24, 7], [22, 32, 8]], half: 4, open: true, lure: 0.4 }],
};
