import { standings, state } from '../core/state';
import { TRACK_LENGTH, plan as map, pointAt, routeCount, routeInfo } from '../maps/track';
import { ghostSpot } from '../modes/ghost';
import { GHOST_COLOUR } from '../modes/ghostLook';
import { flying } from '../weapons/projectiles';
import { el } from './dom';

// The map is the main thing in the corner: every car is a dot in its own colour, the player is an arrow.
const WIDTH = 720;
const EDGE = 40; // room for the dots around the road
const DOT = 17;
const NUMBERS_FROM = 260; // on a narrower map the place numbers are too small to read
const INK = '#17171d';

interface Plan { outline: Path2D; shortcuts: Path2D; height: number; at: (x: number, z: number) => [number, number] }
let plan: Plan | null = null;
let drawn: typeof map | null = null;

/** Fits the whole track into the picture. */
function makePlan(): Plan {
  const points = Array.from({ length: Math.ceil(TRACK_LENGTH / 5) }, (_, i) => pointAt(i * 5));
  const xs = points.map((p) => p.x);
  const zs = points.map((p) => p.z);
  const [left, top] = [Math.min(...xs), Math.min(...zs)];
  const scale = (WIDTH - EDGE * 2) / (Math.max(...xs) - left);
  const at = (x: number, z: number): [number, number] => [EDGE + (x - left) * scale, EDGE + (z - top) * scale];
  const outline = new Path2D();
  points.forEach((p) => outline.lineTo(...at(p.x, p.z)));
  outline.closePath();
  const shortcuts = new Path2D();
  for (let i = 1; i < routeCount(); i++) {
    const { from, to } = routeInfo(i);
    for (let k = 0; k <= 30; k++) {
      const p = pointAt(from + (k / 30) * (to - from), i);
      if (k) shortcuts.lineTo(...at(p.x, p.z));
      else shortcuts.moveTo(...at(p.x, p.z));
    }
  }
  return { outline, shortcuts, at, height: Math.round((Math.max(...zs) - top) * scale + EDGE * 2) };
}

function drawRoad(c: CanvasRenderingContext2D, { outline, shortcuts, at }: Plan): void {
  c.lineJoin = 'round';
  for (const [width, color] of [[20, 'rgba(34,28,38,.92)'], [10, '#ffb81c']] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(shortcuts);
  }
  for (const [width, color] of [[34, 'rgba(34,28,38,.92)'], [22, '#fffaf0']] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(outline);
  }
  const start = pointAt(0);
  const [x, y] = at(start.x, start.z);
  c.fillStyle = INK;
  c.fillRect(x - 4, y - 14, 8, 28);
}

function drawRival(c: CanvasRenderingContext2D, x: number, y: number, color: string, place: string): void {
  c.beginPath();
  c.arc(x, y, DOT, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  c.lineWidth = 5;
  c.strokeStyle = INK;
  c.stroke();
  if (!place) return;
  c.font = 'italic 800 25px Kanit';
  c.lineWidth = 6;
  c.strokeText(place, x - 1, y + 2);
  c.fillStyle = '#ffffff';
  c.fillText(place, x - 1, y + 2);
}

/** A mine that the player has left behind. */
function drawMine(c: CanvasRenderingContext2D, x: number, y: number): void {
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const [a, r] = [(i * Math.PI) / 8, i % 2 ? 9 : 18];
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
  Object.assign(c, { lineWidth: 6, strokeStyle: INK, fillStyle: '#ff3a24' });
  c.stroke();
  c.fill();
}

/** White-rimmed arrow that shows where the player is heading. */
function drawPlayer(c: CanvasRenderingContext2D, x: number, y: number, heading: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(-heading);
  c.beginPath();
  for (const [px, py] of [[31, 0], [-20, 23], [-10, 0], [-20, -23]] as const) c.lineTo(px, py);
  c.closePath();
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 7;
  c.strokeStyle = '#ffffff';
  c.stroke();
  c.fillStyle = '#ffb81c';
  c.fill();
  c.restore();
}

export function drawMinimap(): void {
  const canvas = el<HTMLCanvasElement>('#minimap');
  const c = canvas.getContext('2d');
  if (!c) return;
  if (!plan || drawn !== map) {
    plan = makePlan();
    drawn = map;
  }
  if (canvas.width !== WIDTH || canvas.height !== plan.height) Object.assign(canvas, { width: WIDTH, height: plan.height });
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  drawRoad(c, plan);
  const blink = performance.now() % 700 < 450;
  for (const { kind, owner, x, z } of flying()) if (kind === 'mine' && owner.isPlayer && blink) drawMine(c, ...plan.at(x, z));
  const ghost = ghostSpot();
  if (ghost) drawRival(c, ...plan.at(ghost.x, ghost.z), GHOST_COLOUR, '');
  const order = standings();
  const numbers = canvas.clientWidth >= NUMBERS_FROM;
  // Leaders lie on top of the others, the player on top of everybody.
  for (let i = order.length - 1; i >= 0; i--) {
    const car = order[i] as (typeof order)[number];
    if (!car.isPlayer && !car.out) drawRival(c, ...plan.at(car.x, car.z), car.spec.color, numbers ? String(i + 1) : '');
  }
  if (state.runner && state.elapsed > 0) drawRival(c, ...plan.at(state.runner.x, state.runner.z), '#ffd23a', '');
  const player = order.find((car) => car.isPlayer);
  if (player) drawPlayer(c, ...plan.at(player.x, player.z), player.heading);
}
