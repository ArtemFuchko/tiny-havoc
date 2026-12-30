// How a golden animal holds itself, pure numbers. +x is his front, his feet stand on the ground.
export type Pose = 'hidden' | 'stand' | 'hop' | 'wave' | 'flop' | 'slide' | 'ride' | 'sit' | 'march' | 'dive';
/** `lean` forward and `roll` to the right in radians, `left` and `right` lift the wings, 0 hangs down, `back` folds them along the body.
 * `nod` lifts the head, `look` turns it to his left. `step` -1..1 lifts one foot or the other, `kick` throws the right one up, `paddle` stretches both behind him.
 * `stride` -1..1 swings legs and arms against each other when he runs. `flag` is the end of the scarf: 0 straight back, 1 hangs down, below 0 up. `joy` above a half: he laughs. */
export interface Shape {
  x: number; y: number; lean: number; roll: number; yaw: number; squash: number;
  left: number; right: number; back: number;
  nod: number; look: number;
  step: number; kick: number; paddle: number; stride: number;
  flag: number; flutter: number; joy: number;
}
const LIES = Math.PI / 2;
const TALL = 2.6;
const BELLY = 0.66; // how far his middle is from the snow when he slides

const wave = (t: number, speed: number, size: number): number => Math.sin(t * speed) * size;
export const shape = (more: Partial<Shape>): Shape => ({
  x: 0, y: 0, lean: 0, roll: 0, yaw: 0, squash: 0, left: 0.1, right: 0.1, back: 0, nod: 0, look: 0, step: 0, kick: 0, paddle: 0, stride: 0, flag: 0.75, flutter: 0.1, joy: 0, ...more,
});

/** On top of a rolling tyre he runs backwards, bent forward, arms out. */
function runningOn(radius: number, pose: Pose, t: number, turn: number): Shape {
  if (pose === 'flop') return shape({ y: radius * 2 + Math.max(0, Math.sin(Math.min(1, t * 2.2) * Math.PI)) * 1.1, left: 1.4, right: 1.4, nod: 0.1, flag: 0.2, joy: t < 0.5 ? 1 : 0, lean: 0.1 });
  return shape({ y: radius * 2 + Math.abs(wave(t, 15, 0.1)), lean: 0.42 + wave(t, 3.1, 0.06), roll: turn * 0.35 + wave(t, 4.3, 0.07), left: 0.75 - turn * 0.5 + wave(t, 5, 0.15), right: 0.75 + turn * 0.5 + wave(t, 5.4, 0.15), nod: 0.3, look: -turn * 0.5, stride: wave(t, 15, 1), step: wave(t, 15, 0.7), flag: -0.3, flutter: 0.34 });
}

/** Lies on a leaf that glides over the road, arms ahead; from time to time he looks up and laughs, otherwise he nearly sleeps. */
function lyingOn(high: number, pose: Pose, t: number, turn: number): Shape {
  const up = pose === 'flop' ? Math.max(0, Math.sin(Math.min(1, t * 1.9) * Math.PI)) : 0;
  const falls = pose === 'flop' ? Math.min(1, t * 2.2) : 1;
  return shape({
    x: -1.15 * falls, y: (high + BELLY) * falls + up * 1.2 + Math.abs(wave(t, 5, 0.05)), lean: (LIES - 0.22) * falls, roll: turn * 0.3 + wave(t, 2.3, 0.07),
    left: 0.5, right: 0.5, back: 2.2 * falls, nod: 0.95 * falls + wave(t, 1.6, 0.06), look: -turn * 0.4 + wave(t, 0.8, 0.2), paddle: 1.35 * falls, flag: 0.1, flutter: 0.3, joy: up > 0 || t % 5 < 1.6 ? 1 : 0,
  });
}

/** `t` seconds in this pose; `push` and `turn` are -1..1, how the car under him speeds up and steers. `on`: what he races on, if not his belly: the radius of a tyre or the height of a leaf. */
export function shapeOf(pose: Pose, t: number, push: number, turn: number, on: { tyre?: number; leaf?: number } = {}): Shape {
  if (pose === 'flop' || pose === 'slide') {
    if (on.tyre) return runningOn(on.tyre, pose, t, turn);
    if (on.leaf) return lyingOn(on.leaf, pose, t, turn);
  }
  const hop = Math.abs(Math.sin(t * 7));
  const cheer = Math.max(0, wave(t, 0.9, 1)) ** 6; // from time to time
  switch (pose) {
    case 'hidden': return shape({ y: -TALL * 1.15 });
    case 'hop': return shape({ y: hop * 0.85, left: 0.4 + hop * 1.4, right: 0.4 + hop * 1.4, squash: (0.35 - hop) * 0.35, roll: wave(t, 7, 0.08), nod: 0.12 + hop * 0.14, paddle: hop * 0.5, flag: 0.7 - hop * 1.1, joy: 1 });
    case 'wave': return shape({ y: hop * 0.08, right: 2.3 + wave(t, 15, 0.4), left: 0.5, roll: -0.15 + wave(t, 7.5, 0.05), lean: -0.1, nod: 0.14, look: -0.12, kick: 0.75 + wave(t, 7.5, 0.25), flag: 0.25, flutter: 0.2, joy: 1 });
    case 'flop': case 'slide': return shape({ x: -1.15, y: BELLY + Math.abs(wave(t, 11, 0.07)), lean: LIES - 0.3, roll: turn * 0.35 + wave(t, 6, 0.1), left: 0.75 + wave(t, 13, 0.25), right: 0.75 - wave(t, 13, 0.25), back: -0.5, nod: 0.95 + wave(t, 11, 0.05), look: -turn * 0.5, paddle: 1.45 + wave(t, 13, 0.15), step: wave(t, 13, 0.6), flag: 0.85, flutter: 0.3 });
    case 'ride': return shape({ y: Math.abs(wave(t, 9, 0.05)), lean: 0.1 - push * 0.35, roll: turn * 0.4, left: 0.75 + turn * 0.6 + wave(t, 5, 0.12), right: 0.75 - turn * 0.6 + wave(t, 5.4, 0.12), squash: wave(t, 9, 0.03), look: -turn * 0.55, nod: push * 0.2, flag: -0.05, flutter: 0.34 });
    case 'sit': return shape({ roll: wave(t, 1.7, 0.05), left: 0.15 + cheer * 1.6, right: 0.15 + cheer * 1.6, squash: wave(t, 2.6, 0.02), look: wave(t, 0.7, 0.45), nod: cheer * 0.2, flutter: 0.14, joy: cheer > 0.25 ? 1 : 0 });
    case 'march': return shape({ y: Math.abs(wave(t, 8, 0.12)), roll: wave(t, 8, 0.17), left: 0.45 + wave(t, 8, 0.3), right: 0.45 - wave(t, 8, 0.3), step: wave(t, 8, 1), stride: wave(t, 8, 0.6), look: wave(t, 1.3, 0.3), flag: 0.35, flutter: 0.2 });
    case 'dive': return shape({ x: Math.min(1, t * 2.4) * 0.9, y: 2.1 * Math.sin(Math.min(1, t * 1.7) * Math.PI) - Math.max(0, t - 0.36) * 12, lean: Math.min(1, t * 2.2) * 2.5, left: 2.5, right: 2.5, paddle: 1.3, flag: 0.85 });
    default: return shape({ squash: wave(t, 3, 0.02), left: 0.12 + wave(t, 3, 0.04), right: 0.12 + wave(t, 3, 0.04), look: wave(t, 0.8, 0.35) });
  }
}
