import type { Bowl, DeadLoop, Jump, Press, Shortcut, TrackPlan, Wall } from '../plan';
import { LANDS, type Coconuts, type Hops, type Sneeze, type Tail, type Toll } from '../jungle/tricks';
import type { Slide } from '../slide';

// Draws the middle of a road like a turtle: straight on, a bend to the left or right, up or down. Loops, walls and jumps are parts of the way.
type Point = [x: number, z: number, y: number];
const STEP = 22; // metres between two points of the layout
const LOOP = 170; // straight road a loop takes
const ON_WALL = 44; // metres a way that begins on a wall goes on beside the main road
const RUN_UP = 125; // metres to get up that wall
const WALL_FADES = 36; // ... and behind it until the wall is gone
const WALL_EARLY = 30; // metres a wall beside a bend begins before what is drawn, and ends behind it
const DEGREE = Math.PI / 180;

/** A way beside the main road: it leaves and comes back this far from the middle, positive on the right. */
export interface Way extends Omit<Shortcut, 'layout'> { leaves: number; returns: number; draw?: (pen: Pen) => unknown } // without `draw` it takes the straight line
export interface Drawing extends Pick<TrackPlan, 'layout' | 'shortcuts' | 'slide' | 'presses' | 'bowls' | 'hops' | 'tolls' | 'coconuts' | 'sneezes' | 'tails' | 'wakes'> { jumps: Jump[]; loops: DeadLoop[]; walls: Wall[]; finish: number }

interface Pose { x: number; z: number; tx: number; tz: number }
/** A way with a shape of its own. It hardly ever ends exactly where it should, so the rest is spread over all of it. */
function drawn(draw: (pen: Pen) => unknown, from: Pose, heading: number, to: Pose): [number, number][] {
  const pen = new Pen(from.x, from.z, heading);
  draw(pen);
  const points = pen.line();
  const [ex, ez] = points[points.length - 1] as [number, number];
  return points.map(([x, z], i): [number, number] => {
    const t = i / (points.length - 1);
    const share = t * t * (3 - 2 * t);
    return [x + (to.x - ex) * share, z + (to.z - ez) * share];
  });
}

/** Smooth line between two places that knows where to look at both ends, 0 to 1. */
function curve(from: Pose, to: Pose, reach: number, t: number): [number, number] {
  const [t2, t3] = [t * t, t * t * t];
  const [a, b, c, d] = [2 * t3 - 3 * t2 + 1, (t3 - 2 * t2 + t) * reach, 3 * t2 - 2 * t3, (t3 - t2) * reach];
  return [a * from.x + b * from.tx + c * to.x + d * to.tx, a * from.z + b * from.tz + c * to.z + d * to.tz];
}

export class Pen {
  private readonly points: Point[] = [];
  private readonly jumps: Jump[] = [];
  private readonly loops: DeadLoop[] = [];
  private readonly walls: Wall[] = [];
  private readonly ways: Shortcut[] = [];
  private readonly presses: Press[] = [];
  private readonly bowls: Bowl[] = [];
  private readonly jungle = { hops: [] as Hops[], tolls: [] as Toll[], coconuts: [] as Coconuts[], sneezes: [] as Sneeze[], tails: [] as Tail[] };
  private slides?: Slide;
  private wakes?: number;
  private metres = 0;
  private mirror = 1;

  /** Starts at `x`, `z`, looking along `heading` degrees: 0 is +x, positive turns left. */
  constructor(private x = 0, private z = 0, private heading = 0, private y = 0) {
    this.points.push([x, z, y]);
  }

  private move(length: number, bends: number, rise: number): this {
    const turn = bends * this.mirror;
    const count = Math.max(1, Math.round(length / STEP));
    const [low, step, bend] = [this.y, length / count, (turn * DEGREE) / count];
    for (let i = 1; i <= count; i++) {
      const angle = this.heading * DEGREE + bend / 2;
      const chord = bend ? (step * Math.sin(bend / 2)) / (bend / 2) : step;
      this.x += Math.cos(angle) * chord;
      this.z -= Math.sin(angle) * chord;
      this.heading += bend / DEGREE;
      const t = i / count;
      this.y = low + rise * t * t * (3 - 2 * t);
      this.points.push([this.x, this.z, this.y]);
    }
    this.metres += length;
    return this;
  }

  /** Everything drawn so far, seen from above. */
  line(): [number, number][] { return this.points.map(([x, z]) => [x, z]); }

  go(length: number, rise = 0): this { return this.move(length, 0, rise); }
  left(degrees: number, radius: number, rise = 0): this { return this.move(degrees * DEGREE * radius, degrees, rise); }
  right(degrees: number, radius: number, rise = 0): this { return this.move(degrees * DEGREE * radius, -degrees, rise); }

  /** Straight through a ring; `side` is where it lets the car out. */
  loop(side: 1 | -1 = 1, radius?: number): this {
    this.loops.push({ at: this.metres + LOOP / 2, side, ...(radius ? { radius } : {}) });
    return this.go(LOOP);
  }

  /** A ramp and a hole; the way includes the run-up and the landing. */
  jump(gap: number, more: Partial<Jump> = {}): this {
    this.go(60);
    this.jumps.push({ at: this.metres, gap, ...more });
    return this.go(gap + 60);
  }

  /** Everything `draw` adds bends the other way round. */
  flip(draw: (pen: this) => unknown): this {
    this.mirror *= -1;
    draw(this);
    this.mirror *= -1;
    return this;
  }

  /** Two groups of snowmen to knock over, the first one on this side, the second one on the other: 230 m of straight road. */
  skittles(side: 'left' | 'right'): this {
    const first = side === 'right' ? 1 : -1;
    this.go(26);
    this.bowls.push({ at: this.metres, side: first });
    this.go(106);
    this.bowls.push({ at: this.metres, side: first === 1 ? -1 : 1 });
    return this.go(98);
  }

  /** Two plates of a scrap press hang over the road here. */
  press(): this {
    this.go(40);
    this.presses.push({ at: this.metres });
    return this.go(40);
  }

  /** Three mushrooms stand in a row on this side and throw cars from one to the next: straight road. */
  mushrooms(side: 'left' | 'right'): this {
    this.go(50);
    this.jungle.hops.push({ at: this.metres, side: side === 'right' ? 1 : -1 });
    return this.go(LANDS + 40);
  }

  /** A monkey hangs over this side of the road and takes a charge from whoever drives under it. */
  toll(side: 'left' | 'right'): this {
    this.go(40);
    this.jungle.tolls.push({ at: this.metres, side: side === 'right' ? 1 : -1 });
    return this.go(40);
  }

  /** Coconuts roll along everything that `draw` adds. */
  coconuts(draw: (pen: this) => unknown): this {
    const from = this.metres;
    draw(this);
    this.jungle.coconuts.push({ from, to: this.metres });
    return this;
  }

  /** An elephant lies on this side, its trunk is a ramp: 330 m of straight road. */
  sneeze(side: 'left' | 'right'): this {
    this.go(80);
    this.jungle.sneezes.push({ at: this.metres, side: side === 'right' ? 1 : -1 });
    return this.go(250);
  }

  /** The tail of the giant snake lies on this side and sweeps over the road when it is awake. */
  tail(side: 'left' | 'right'): this {
    this.go(40);
    this.jungle.tails.push({ at: this.metres, side: side === 'right' ? 1 : -1 });
    return this.go(40);
  }

  /** Here the leader wakes the giant snake at the end of the first lap. */
  wake(): this {
    this.wakes = this.metres;
    return this;
  }

  /** From the end of the first lap on an avalanche lies here, a ramp in the middle of the road; the hill stands on this side. */
  slide(side: 1 | -1 = 1): this {
    this.go(90);
    this.slides = { at: this.metres, half: 11, ramp: 34, lift: 2.4, side };
    return this.go(100);
  }

  /** Everything `draw` adds has a wall on this side to drive on. */
  wall(side: 'left' | 'right', draw: (pen: this) => unknown): this {
    const from = this.metres;
    draw(this);
    this.walls.push({ from: from - WALL_EARLY, to: this.metres + WALL_EARLY, side: side === 'right' ? 1 : -1 });
    return this;
  }

  /** The main road goes on as `draw` says, a way (or two side by side) takes the short cut from its beginning to its end. */
  way(ways: Way | readonly Way[], draw: (pen: this) => unknown): this {
    const ends = [ways].flat().map((way: Way) => this.leave(way));
    draw(this);
    for (const end of ends) end();
    return this;
  }

  /** Begins a way here; what it returns has to be called where the way comes back. A way that begins on a wall brings that wall along. */
  private leave({ leaves, returns, draw: own, ...way }: Way): () => void {
    const start = this.heading;
    const place = (aside: number): Pose => {
      const [tx, tz] = [Math.cos(this.heading * DEGREE), -Math.sin(this.heading * DEGREE)];
      return { x: this.x - tz * aside, z: this.z + tx * aside, tx, tz };
    };
    const first = place(leaves);
    const straight = way.wall ? ON_WALL : 0;
    if (straight) this.walls.push({ from: this.metres - RUN_UP, to: this.metres + straight + WALL_FADES, side: way.side ?? 1, cut: this.metres + straight - 2 });
    const from = { ...first, x: first.x + first.tx * straight, z: first.z + first.tz * straight };
    return () => {
      const to = place(returns);
      this.ways.push({ ...way, layout: own ? drawn(own, first, start, to) : this.straightOn(first, from, to, straight) });
    };
  }

  /** The straight line from a fork to where the roads meet again, `straight` metres of it beside the main road. */
  private straightOn(first: Pose, from: Pose, to: Pose, straight: number): [number, number][] {
    const reach = Math.hypot(to.x - from.x, to.z - from.z);
    const count = Math.max(4, Math.round(reach / STEP));
    const layout = Array.from({ length: count + 1 }, (_, i): [number, number] => curve(from, to, reach, i / count));
    if (straight) layout.unshift([first.x, first.z], [first.x + (first.tx * straight) / 2, first.z + (first.tz * straight) / 2]);
    return layout;
  }

  /** Closes the ring with a smooth way back to the start line. A sprint ends `rest` metres before it. */
  home(pull = 1, rest = 230): Drawing {
    const [sx, sz, sy] = this.points[0] as Point;
    const [nx, nz] = this.points[1] as Point;
    const first = Math.atan2(-(nz - sz), nx - sx);
    const [ax, az, ay] = [this.x, this.z, this.y];
    const reach = Math.hypot(sx - ax, sz - az) * pull;
    const [hx, hz] = [Math.cos(this.heading * DEGREE) * reach, -Math.sin(this.heading * DEGREE) * reach];
    const [ex, ez] = [Math.cos(first) * reach, -Math.sin(first) * reach];
    const at = (t: number): Point => [...curve({ x: ax, z: az, tx: hx, tz: hz }, { x: sx, z: sz, tx: ex, tz: ez }, 1, t), ay + (sy - ay) * t * t * (3 - 2 * t)];
    const count = Math.max(2, Math.round((Math.hypot(sx - ax, sz - az) * 1.25) / STEP));
    for (let i = 1; i < count; i++) this.points.push(at(i / count));
    const { points, jumps, loops, walls, ways, presses, bowls, jungle, wakes } = this;
    const length = points.reduce((sum, [x, z], i) => { const [u, w] = points[(i + 1) % points.length] as Point; return sum + Math.hypot(u - x, w - z); }, 0);
    return { layout: points, jumps, loops, walls, shortcuts: ways, finish: length - rest, presses, bowls, ...jungle, ...(wakes ? { wakes } : {}), ...(this.slides ? { slide: this.slides } : {}) };
  }
}
