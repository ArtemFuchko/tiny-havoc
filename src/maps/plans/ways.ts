import type { Pen, Way } from './pen';

// The ways the tracks of all worlds are made of. Both roads take the same time: a way is for getting away from the crowd, or for the crates that wait on a loop, a spiral or over a pond.
// Every way comes with the road that goes around it: `pen.way(LOOP, aroundLoop)`.
type Draw = (pen: Pen) => unknown;
/** A way and the road around it, the other way round: `pen.way(...onTheLeft(LAKE, besideLake))`. Tracks whose forks all lead to the right soon feel the same. */
export const onTheLeft = ({ draw, side, leaves, returns, ...way }: Way, around: Draw): [Way, Draw] => [
  { ...way, leaves: -leaves, returns: -returns, ...(side ? { side: side === 1 ? -1 : 1 } : {}), ...(draw ? { draw: (p) => p.flip(draw) } : {}) },
  (p) => p.flip(around),
];

export const LOOP: Way = { kind: 'loop', half: 8, lure: 0.4, side: 1, leaves: 9.5, returns: 9.5 };
export const aroundLoop: Draw = (p) => p.left(90, 75).right(180, 75).left(90, 75);

/** Two loops side by side, far enough from each other for both ways in and both ways out; the main road goes around both. */
export const aroundLoops: Draw = (p) => p.left(90, 77).right(180, 77).left(90, 77);
export const TWO_LOOPS: readonly Way[] = [
  { ...LOOP, lure: 0.28, side: -1, leaves: -2, returns: -2, look: 'pink', draw: (p) => p.go(4).left(15.6, 223).right(15.6, 223).go(60).right(15.6, 223).left(15.6, 223).go(4) },
  { ...LOOP, lure: 0.28, side: 1, leaves: 17, returns: 17, look: 'mint', draw: (p) => p.go(4).right(15.6, 223).left(15.6, 223).go(60).left(15.6, 223).right(15.6, 223).go(4) },
];

/** From high up a wall on the right it takes cars upside down over the road and sets them down on the left. */
export const SPIRAL: Way = { kind: 'spiral', half: 7, lure: 0.35, side: 1, wall: 32, leaves: 32, returns: -9.5 };
export const underSpiral: Draw = (p) => p.go(60).right(42, 100).left(84, 100).right(42, 100);

/** Crosses the main road high above it. */
export const BRIDGE: Way = { kind: 'bridge', half: 9, lure: 0.45, rise: 13, leaves: 9.5, returns: -9.5, draw: (p) => p.right(24, 150).left(48, 150).right(24, 150).left(24, 150).right(48, 150).left(24, 150) };
export const underBridge: Draw = (p) => p.left(24, 150).right(48, 150).left(24, 150).right(24, 150).left(48, 150).right(24, 150);

/** Ice that nobody has roughened. */
export const LAKE: Way = { kind: 'lake', half: 9, lure: 0.45, grip: 0.38, leaves: 9.5, returns: 9.5, draw: (p) => p.right(34, 160).left(68, 160).right(34, 160) };
export const besideLake: Draw = (p) => p.left(34, 160).right(68, 160).left(34, 160);

/** The frozen river beside the road: both sides see each other all the time. */
export const RIVER: Way = { kind: 'river', half: 9, lure: 0.45, grip: 0.55, leaves: 9.5, returns: 9.5, draw: (p) => p.right(20, 180).left(20, 180).go(250).left(20, 180).right(20, 180) };
export const besideRiver: Draw = (p) => p.left(20, 180).right(20, 180).go(250).right(20, 180).left(20, 180);

/** Down under the ice, below the main road and up on its other side. */
export const TUNNEL: Way = { kind: 'tunnel', half: 9, lure: 0.45, rise: -12.5, leaves: 9.5, returns: -9.5, draw: (p) => p.right(24, 190).left(48, 190).right(24, 190).left(24, 190).right(48, 190).left(24, 190) };
export const overTunnel: Draw = (p) => p.left(24, 190).right(48, 190).left(24, 190).right(24, 190).left(48, 190).right(24, 190);

/** A bridge without its middle: a leap over the main road and everybody on it. Whoever is too slow comes down there. */
export const LEAP: Way = { ...BRIDGE, gap: 50, lure: 0.42 };

/** A giant pipe; one can drive up to its ceiling. */
export const PIPE: Way = { kind: 'pipe', half: 9, lure: 0.45, leaves: 9.5, returns: 9.5, draw: (p) => p.right(34, 220).left(68, 220).right(34, 220) };
export const besidePipe: Draw = (p) => p.left(34, 220).right(68, 220).left(34, 220);

/** The car wash: wet and full of foam, tyres hold a little less. */
export const WASH: Way = { kind: 'wash', half: 9, lure: 0.45, grip: 0.75, leaves: 9.5, returns: 9.5, draw: (p) => p.right(22, 170).left(22, 170).go(170).left(22, 170).right(22, 170) };
export const besideWash: Draw = (p) => p.left(22, 170).right(22, 170).go(170).right(22, 170).left(22, 170);

/** On the back of a giant snake: high over the ground, in tight bends. */
export const SNAKE: Way = { kind: 'snake', half: 8, lure: 0.45, rise: 5.5, leaves: 9.5, returns: 9.5, draw: (p) => p.right(38, 105).left(76, 105).right(76, 105).left(76, 105).right(38, 105) };
export const besideSnake: Draw = (p) => p.left(30, 150).right(60, 150).left(30, 150).go(28);

/** A pond in the middle of the road; whoever does not want to jump drives past it. */
export const POND = { half: 9.5, ramp: 26, lift: 1.7 } as const;
/** What all tracks of a world have in common. */
export const FAST = { laps: 1, theme: 'winter', dirt: 'snow', half: 19, pace: 1.9 } as const;
export const YARDS = { ...FAST, theme: 'yard', dirt: 'mud' } as const;
export const JUNGLES = { ...FAST, theme: 'jungle', dirt: 'mud' } as const;
