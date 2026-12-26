import type { DeadLoop, Jump, TrackPlan, Wall } from '../plan';

// Draws the middle of a road like a turtle: straight on, a bend to the left or right, up or down. Loops, walls and jumps are parts of the way.
type Point = [x: number, z: number, y: number];
const STEP = 22; // metres between two points of the layout
const LOOP = 170; // straight road a loop takes
const DEGREE = Math.PI / 180;

export interface Drawing extends Pick<TrackPlan, 'layout'> { jumps: Jump[]; loops: DeadLoop[]; walls: Wall[]; finish: number }

export class Pen {
  private readonly points: Point[] = [];
  private readonly jumps: Jump[] = [];
  private readonly loops: DeadLoop[] = [];
  private readonly walls: Wall[] = [];
  private metres = 0;

  /** Starts at `x`, `z`, looking along `heading` degrees: 0 is +x, positive turns left. */
  constructor(private x = 0, private z = 0, private heading = 0, private y = 0) {
    this.points.push([x, z, y]);
  }

  private move(length: number, turn: number, rise: number): this {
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

  /** Everything `draw` adds has a wall on this side to drive on. */
  wall(side: 'left' | 'right', draw: (pen: this) => unknown): this {
    const from = this.metres;
    draw(this);
    this.walls.push({ from, to: this.metres, side: side === 'right' ? 1 : -1 });
    return this;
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
    const at = (t: number): Point => {
      const [t2, t3] = [t * t, t * t * t];
      const [a, b, c, d] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2];
      return [a * ax + b * hx + c * sx + d * ex, a * az + b * hz + c * sz + d * ez, ay + (sy - ay) * t * t * (3 - 2 * t)];
    };
    const count = Math.max(2, Math.round((Math.hypot(sx - ax, sz - az) * 1.25) / STEP));
    for (let i = 1; i < count; i++) this.points.push(at(i / count));
    const { points, jumps, loops, walls } = this;
    const length = points.reduce((sum, [x, z], i) => { const [u, w] = points[(i + 1) % points.length] as Point; return sum + Math.hypot(u - x, w - z); }, 0);
    return { layout: points, jumps, loops, walls, finish: length - rest };
  }
}
