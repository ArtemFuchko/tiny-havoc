import { sound } from '../audio/sounds';
import { CELL, type Thing } from '../builder/catalog';
import { carries, cellAt, ownerOf, thingAt, type Grid } from '../builder/grid';
import type { Spot } from '../builder/line';
import { TROUBLE, makeRoute, type Route } from '../builder/route';
import { MOST_THINGS, dropTrack, gridNow, keepTrack, lookAt, moveThing, numberAt, ownTracks, things } from '../builder/store';
import { groundAt, land, middle } from '../core/bird';
import { markLine, markPlace, markTrouble, showMarks } from '../maps/desk/marks';
import { showRoads, showThings } from '../maps/desk/own';
import type { TrackPlan } from '../maps/plan';
import { actsFor, bindPanel, drawPanel, hintFor, showPanel, type Act } from '../ui/builderPanel';
import { el } from '../ui/dom';
import { bindGestures } from '../ui/gestures';
import { carryTo, emptyHand, grab, grabNew, moveHeld, standing, type Held } from './builderHand';
import { drivePen } from './builderPen';
import { tryOut } from './builderTrial';
import { redraw, seeAll, seeMore, seeTrack } from './builderView';

// The player's own desk from above: things are put down, a finger draws the road between them.
let working = false;
let grid: Grid;
let picked = -1; // chosen track
let open = -1; // track that is being changed; the next free number for a new one
let drawing = false;
let line: Spot[] = [];
let draft: { drawn: Spot[]; route: Route } | null = null;
let held: Held | null = null;
let leave: (plan: TrackPlan | null, race: boolean) => void = () => undefined;

export const isBuilding = (): boolean => working;

const troubles = (): Route['problems'] => (held || drawing ? [] : draft?.route.problems ?? []);

/** Draws panels and marks again. `word` tells what went wrong just now. */
function refresh(word = ''): void {
  redraw();
  const bad = !!word || !!(held && !held.fits) || troubles().length > 0;
  const [trouble] = troubles();
  const now = { held: !!held, fits: !!held?.fits, fresh: (held?.index ?? 0) < 0, drawing, open: open >= 0, trouble: trouble && TROUBLE[trouble.kind], draft: !!draft, picked: ownTracks()[picked]?.plan.name, tracks: ownTracks().length };
  drawPanel({ hint: word || hintFor(now), bad, acts: actsFor(now), shelf: !drawing && picked < 0, tracks: ownTracks(), picked, open });
  showMarks(working, !!held || drawing);
  markPlace(held && standing(held, grid), !!held?.fits);
  markLine(drawing ? line : []);
  markTrouble(troubles().flatMap((p) => p.spots));
}

/** Another state of the desk; `roads` when finished tracks have changed too. */
function rebuild(roads = false): void {
  grid = gridNow(open, held?.index);
  showThings(grid);
  if (roads) showRoads(ownTracks().filter((_, i) => i !== open).map((t) => t.plan), grid);
  if (draft && !held) plan(draft.drawn);
  refresh();
}

/** Makes the road for a drawn line and shows it right away. */
function plan(drawn: Spot[], without: Spot[] = []): Route {
  const route = makeRoute(drawn, grid, lookAt(open), without);
  draft = { drawn, route };
  showRoads([route.plan], grid, true);
  return route;
}
function dropDraft(): void {
  draft = null;
  showRoads([], grid, true);
}

// ---------- things ----------
function take(thing: Thing, where: Spot = middle()): void {
  putDown();
  if (things().length >= MOST_THINGS) return refresh('THE DESK IS FULL');
  picked = -1;
  held = grabNew(thing.id, where, grid);
  refresh();
}
function carry(x: number, y: number): void {
  if (held) carryTo(held, grid, groundAt(x, y));
  refresh();
}
/** Nobody has to press OK: a thing goes down by itself as soon as the player does something else. Where it does not fit, it goes back. */
function putDown(): void {
  if (!held) return;
  if (held.fits) {
    moveThing(held.index, held.placed);
    sound('land');
  }
  letGo();
}
function letGo(): void {
  held = null;
  emptyHand();
  rebuild();
}

/** A tap on the desk takes a thing into the hand or chooses a track. */
function tap(px: number, py: number): void {
  if (drawing) return;
  putDown();
  const { x, z } = groundAt(px, py, 6);
  const owner = grid.owner[cellAt(x, z)] ?? 0;
  if (owner > 1) return open < 0 ? choose(owner - 2) : undefined;
  const found = thingAt(grid, x, z);
  if (!found) return choose(-1);
  if (carries(grid, found)) return refresh('TAKE THE TOP ONE FIRST');
  if (ownerOf(grid, found)) return refresh('A TRACK STANDS ON IT. EDIT THE TRACK FIRST');
  picked = -1;
  grid = gridNow(open, found.index);
  showThings(grid);
  held = grab(found, grid);
  refresh();
}

// ---------- tracks ----------
function choose(index: number): void {
  putDown();
  picked = index;
  const track = ownTracks()[index];
  if (track) seeTrack(track.plan);
  refresh();
}

/** Opens a track: its road can be drawn again and the things under it are free. */
function change(index: number): void {
  open = index;
  const known = ownTracks()[index];
  draft = known ? { drawn: known.drawn.map(([x, z]) => ({ x, z })), route: { plan: known.plan, problems: [], path: [] } } : null;
  drawing = !known;
  line = [];
  rebuild(true);
}
function endChange(): void {
  open = -1;
  drawing = false;
  dropDraft();
  rebuild(true);
}

function endLine(): void {
  const drawn = line;
  line = [];
  if (drawn.length < 8) return refresh(); // only a slip of the finger
  drawing = false;
  seeTrack(plan(drawn).plan, true);
  refresh();
}

/** The track is locked together with everything under it. */
function finish(): void {
  if (!draft) return;
  const { drawn } = draft;
  const route = tryOut(draft.route, (without) => plan(drawn, without));
  if (!route) return refresh('THE CARS GOT STUCK. DRAW IT A BIT WIDER');
  if (route.problems.length) return refresh();
  const index = keepTrack({ number: numberAt(open), drawn: drawn.map(({ x, z }) => [Math.round(x), Math.round(z)] as const), plan: route.plan });
  sound('finish');
  endChange();
  choose(index);
}

const DO: Record<Act, () => void> = {
  new: () => change(ownTracks().length),
  edit: () => change(picked),
  delete: () => {
    dropTrack(picked);
    picked = -1;
    rebuild(true);
  },
  race: () => close(true),
  back: () => close(false),
  ok: () => (drawing ? endLine() : !held ? finish() : held.fits ? putDown() : refresh('IT DOES NOT FIT HERE')),
  again: () => {
    dropDraft();
    drawing = true;
    refresh();
  },
  cancel: () => (held ? letGo() : endChange()),
  away: () => {
    if (held) moveThing(held.index, null);
    letGo();
  },
  turn: () => {
    if (held) moveHeld(held, grid, 0, 0, 1);
    refresh();
  },
};

export function bindBuilder(onLeave: typeof leave): void {
  leave = onLeave;
  bindPanel({ act: (act) => DO[act](), take: (thing, at) => take(thing, at && groundAt(...at)), carry, back: letGo, pick: choose });
  let last: Spot = { x: 0, z: 0 };
  bindGestures(el('#game'), isBuilding, {
    down: (x, y) => {
      last = groundAt(x, y);
      line = drawing ? [last] : [];
    },
    move: (x, y, dx, dy) => {
      const now = groundAt(x, y);
      if (held) moveHeld(held, grid, now.x - last.x, now.z - last.z);
      else if (!drawing) seeMore(dx, dy, 1, x, y);
      else if (Math.hypot(now.x - (line.at(-1)?.x ?? 0), now.z - (line.at(-1)?.z ?? 0)) > 7) line.push(now);
      last = now;
      if (held) refresh();
      else markLine(line);
      redraw();
    },
    up: () => drawing && endLine(),
    tap,
    cancel: () => {
      line = [];
      refresh();
    },
    view: seeMore,
  });
}

/** One step with the keys: moves the thing in the hand by a cell. While a track is being drawn they steer the pen. */
export function nudge(x: number, y: number): boolean {
  if (held) moveHeld(held, grid, x * CELL, y * CELL);
  if (held) refresh();
  return !!held || drawing;
}
export function drawWithKeys(dt: number): void {
  if (!drawing) return;
  if (drivePen(line, dt)) return endLine();
  if (line.length) markLine(line);
  redraw();
}

/** Opens the desk; its models have to be there already. */
export function openBuilder(track: TrackPlan | null): void {
  working = true;
  [picked, open, drawing, line, draft, held] = [-1, -1, false, [], null, null];
  grid = gridNow();
  showPanel(true);
  seeAll();
  choose(ownTracks().findIndex((t) => t.plan === track));
}

function close(race: boolean): void {
  const chosen = ownTracks()[picked]?.plan ?? null;
  putDown();
  if (open >= 0) endChange();
  working = false;
  showMarks(false);
  showPanel(false);
  land();
  leave(chosen, race);
}
