import { RAIL, WALL, type TrackSample } from './sizes';

// Where a shortcut leaves the main road and comes back.
/** Room between the middle of a lane and the barrier beside it; the main road has the same between WALL and RAIL. */
export const laneEdge = (half: number): number => half + RAIL - WALL;

const CORNER = 0.08; // share of a lane at both ends where its slope begins and ends softly
const FLAT = 10; // samples after a fork where a lane stops leaning with the main road
const LOOK = 8; // samples to both sides when following the main road

const RUNS_DOWN = 150; // metres a tunnel needs to get down, and up again
/** Softly up and down again, 0 to 1 and back. A bridge is highest in the middle, a tunnel stays deep; `long` metres is the whole way. */
export function hump(t: number, deep = false, long = 1): number {
  if (t <= 0 || t >= 1) return 0;
  if (!deep) return Math.sin(Math.PI * t) ** 2;
  const k = Math.min(1, (Math.min(t, 1 - t) * long) / RUNS_DOWN);
  return k * k * (3 - 2 * k);
}

export interface Join {
  apart: readonly [first: number, last: number]; // samples of the lane between which it runs on its own
  gates: readonly [end: number, start: number]; // samples of the main road next to them
}

/** From 0 to 1 in a straight line with rounded ends. */
const climb = (t: number): number => (t > 0.5 ? 1 - climb(1 - t) : t < CORNER ? t ** 2 / (2 * CORNER * (1 - CORNER)) : (t - CORNER / 2) / (1 - CORNER));

/**
 * Gives a lane its heights. Where it touches the main road both lie at the same height, otherwise one would cut through the other;
 * in between it goes straight up or down. `main` is the main road without its ramps. A lane that begins on a wall lies beside the main road for `take` samples,
 * a bridge is `rise` metres higher in the middle, a tunnel as much deeper.
 */
export function joinLane(lane: TrackSample[], main: readonly TrackSample[], start: number, end: number, half: number, mainHalf: number, take = 0, rise = 0): Join {
  const n = main.length;
  const middle = Math.floor(lane.length / 2);
  const near = laneEdge(mainHalf) + laneEdge(half);
  const apart: [number, number] = [middle, middle];
  const gates: [number, number] = [start, end];
  const follow = (from: number, to: number, first: number, side: 0 | 1): void => {
    const step = Math.sign(to - from);
    let at = first;
    for (let i = from; i !== to; i += step) {
      const p = lane[i] as TrackSample;
      const away = (k: number): number => { const q = main[((k % n) + n) % n] as TrackSample; return Math.hypot(p.x - q.x, p.z - q.z); };
      let best = at;
      for (let k = at - LOOK; k <= at + LOOK; k++) if (away(k) < away(best)) best = k;
      at = best;
      const q = main[((at % n) + n) % n] as TrackSample;
      const far = away(at);
      p.y = q.y;
      p.bank = q.slope * (p.tx * q.tz - p.tz * q.tx); // a lane leaves at an angle, so its two edges lie at different heights
      if (side === 0 && take ? i < take : far <= near) continue;
      for (let k = 1; k < FLAT; k++) (lane[i + k * step] as TrackSample).bank = p.bank * (1 - k / FLAT);
      [apart[side], gates[side]] = [i, at];
      return;
    }
  };
  follow(0, middle, start, 0);
  follow(lane.length - 1, middle - 1, end, 1);
  const [first, last] = apart;
  const [low, high] = [(lane[first] as TrackSample).y, (lane[last] as TrackSample).y];
  const long = Math.max(1, last - first); // a sample is about a metre
  for (let i = first; i <= last; i++) (lane[i] as TrackSample).y = low + (high - low) * climb((i - first) / long) + rise * hump((i - first) / long, rise < 0, long);
  lane.forEach((p, i) => {
    const [a, b] = [lane[Math.max(0, i - 1)], lane[Math.min(lane.length - 1, i + 1)]] as [TrackSample, TrackSample];
    p.slope = (b.y - a.y) / (Math.hypot(b.x - a.x, b.z - a.z) || 1);
  });
  return { apart, gates };
}
