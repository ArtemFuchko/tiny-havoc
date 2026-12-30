import { clamp } from '../../core/math';

// Where the tricks of the jungle are at a moment of the race. Pure data: `modes/` decides what they do to a car, the files beside this one draw them.
export interface Hops { at: number; side: 1 | -1 } // the first mushroom
export interface Toll { at: number; side: 1 | -1 }
export interface Coconuts { from: number; to: number }
export interface Sneeze { at: number; side: 1 | -1 } // the edge of the trunk
export interface Tail { at: number; side: 1 | -1 } // where it is at home

/** Three mushrooms, every one higher than the last: metres behind the first, height of the top, half as wide as the cap. */
export const CAPS = [{ far: 0, high: 2.2, wide: 7.2 }, { far: 82, high: 6.6, wide: 7.9 }, { far: 190, high: 10.4, wide: 8.6 }] as const;
/** Metres behind the first one where whoever has taken all three comes down. */
export const LANDS = 332;
const GRAVITY = 32; // of `vehicles/flight`
/** How fast a car has to go up to come down again `far` metres further on; heights over the road, `speed` along it. */
export const upTo = (from: number, to: number, far: number, speed: number): number => ((to - from) * speed) / far + (GRAVITY * far) / speed / 2;
/** Height on that way, `share` 0 to 1 of it. */
export function onArc(from: number, to: number, far: number, speed: number, share: number): number {
  const t = (far / speed) * share;
  return from + upTo(from, to, far, speed) * t - (GRAVITY * t ** 2) / 2;
}
/** Metres from the middle of the road to whatever stands on one half of it. */
export const ASIDE = 9.4;

/** The monkey swings from side to side over its half of the road: `reach` metres to both sides of its hand, `throws` metres ahead lands what it has stolen, after `flies` seconds. */
export const MONKEY = { sway: 4.2, period: 2.9, reach: 3.2, high: 4.6, throws: 185, flies: 1.5, rests: 2.6 };
export const monkeyAt = ({ side, at }: Toll, time: number): number => side * ASIDE + MONKEY.sway * Math.sin((time / MONKEY.period) * Math.PI * 2 + at);

/** Coconuts: radius, metres between two of them, metres per second at the usual pace, how far they roll to both sides, metres of one bend, metres in which they come out of the bushes and go back. */
export const NUT = { size: 2.9, apart: 64, fast: 19, sway: 12.6, wave: 170, edge: 34, bush: 30 };
export const nutsIn = ({ from, to }: Coconuts): number => Math.floor((to - from) / NUT.apart);
/** Where one of them is; `trip` counts how often it has come out of the bushes. */
export function nutAt({ from, to }: Coconuts, i: number, time: number, pace: number): { metres: number; offset: number; trip: number } {
  const long = to - from;
  const way = i * NUT.apart + time * NUT.fast * pace;
  const trip = Math.floor(way / long);
  const s = way - trip * long;
  const side = (i + trip) % 2 ? 1 : -1;
  const out = Math.max(1 - s / NUT.edge, 1 - (long - s) / NUT.edge, 0);
  return { metres: from + s, offset: NUT.sway * Math.sin((s / NUT.wave) * Math.PI * 2 + i * 2.3) * (1 - out) + side * NUT.bush * out ** 1.5, trip };
}

/** The trunk: half as wide, metres of its slope, height of its edge, metres that a sneeze throws a car. */
export const TRUNK = { half: 4.6, long: 56, high: 5.6, throws: 190, soft: 1.6 };
/** What a trunk adds to the road here. Its sides are steep, but not a wall. */
export function trunkAt(sneezes: readonly Sneeze[] | undefined, metres: number, offset: number): { up: number; steep: number; hole: boolean } | null {
  for (const { at, side } of sneezes ?? []) {
    const share = (metres - at) / TRUNK.long + 1;
    const aside = Math.abs(offset - side * ASIDE);
    if (share <= 0 || share > 1 || aside > TRUNK.half + TRUNK.soft) continue;
    const full = clamp((TRUNK.half + TRUNK.soft - aside) / TRUNK.soft, 0, 1);
    return { up: TRUNK.high * share ** 2 * full, steep: ((2 * TRUNK.high * share) / TRUNK.long) * full, hole: false };
  }
  return null;
}

/** The tail comes in from its side, sweeps as far as `reach` metres beyond the middle and goes home again, once in every `period` seconds. */
export const TAIL = { period: 4.2, reach: 5.5, thick: 3, high: 3.4, home: 30 };
/** 0 at home, 1 as far on the road as it gets. It trembles before it comes. */
export function sweepAt(time: number): { out: number; warns: number } {
  const t = (time / TAIL.period) % 1;
  const bend = (k: number): number => { const s = clamp(k, 0, 1); return s * s * (3 - 2 * s); };
  return { out: t < 0.36 ? 0 : t < 0.56 ? bend((t - 0.36) / 0.2) : t < 0.7 ? 1 : 1 - bend((t - 0.7) / 0.3), warns: t > 0.12 && t < 0.36 ? (t - 0.12) / 0.24 : 0 };
}
/** Where on the road its tip is. */
export const tipAt = (side: number, time: number): number => side * (TAIL.home - (TAIL.home + TAIL.reach) * sweepAt(time).out);

/** Humps run over the back of the snake towards its tail when it is awake: height, half of their length, metres from one to the next, metres per second at the usual pace. */
export const HUMP = { high: 1.2, long: 15, apart: 104, fast: 9 };
/** `metres` real ones along its back, `whole` of them; both ends stay on the ground. */
export function waveAt(metres: number, whole: number, time: number, pace: number): { up: number; steep: number } {
  const s = (((metres + time * HUMP.fast * pace) % HUMP.apart) + HUMP.apart) % HUMP.apart - HUMP.apart / 2;
  const ends = clamp((Math.min(metres, whole - metres) - 60) / 30, 0, 1);
  if (Math.abs(s) >= HUMP.long || !ends) return { up: 0, steep: 0 };
  const a = (s / HUMP.long) * Math.PI;
  return { up: ((HUMP.high * ends) / 2) * (1 + Math.cos(a)), steep: ((-HUMP.high * ends * Math.PI) / (2 * HUMP.long)) * Math.sin(a) };
}
