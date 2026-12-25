import type { TrackPlan } from '../maps/plan';
import { layGrid, type Grid, type Line, type Placed } from './grid';

// What the player has built on the desk: things and up to five tracks. Lives in the browser, like the rest of the profile.
export const MOST_TRACKS = 5;
export const MOST_THINGS = 60;
/** `drawn` is the line of the finger; the road is made from it again when things under it move. */
export interface OwnTrack { drawn: Line; plan: TrackPlan }
interface World { things: Placed[]; tracks: OwnTrack[] }

const KEY = 'tiny-havoc-desk';
const COLORS = ['#ff5fa4', '#3f9bff', '#4bbf58', '#a35bff', '#ff8a1e'] as const;

function load(): World {
  try {
    const { things = [], tracks = [] } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<World>;
    return { things, tracks: tracks.slice(0, MOST_TRACKS) };
  } catch {
    return { things: [], tracks: [] };
  }
}
const world = load();
function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(world));
  } catch {
    // Not saved, still there until the page is closed.
  }
}

export const things = (): readonly Placed[] => world.things;
export const ownTracks = (): readonly OwnTrack[] => world.tracks;
/** Puts a thing down in a new place, or takes it away. `index` is its old number, -1 for a new one. */
export function moveThing(index: number, to: Placed | null): void {
  world.things = [...world.things.filter((_, i) => i !== index), ...(to ? [to] : [])];
  save();
}
export function keepTrack(track: OwnTrack, index: number): void {
  world.tracks[Math.min(index, world.tracks.length)] = track;
  save();
}
export function renameTrack(index: number, name: string): void {
  const track = world.tracks[index];
  if (track && name) track.plan.name = name;
  save();
}
export function dropTrack(index: number): void {
  world.tracks.splice(index, 1);
  save();
}

/** The next free name and colour: School desk 1, 2, 3... */
export function freshLook(): Pick<TrackPlan, 'name' | 'color'> {
  const taken = new Set(world.tracks.map(({ plan }) => plan.color));
  for (let n = 1; ; n++) {
    const name = `School desk ${n}`;
    if (!world.tracks.some(({ plan }) => plan.name === name)) return { name, color: COLORS.find((c) => !taken.has(c)) ?? COLORS[0] };
  }
}

const lineOf = ({ plan }: OwnTrack): Line => plan.layout.map(([x, z]) => [x, z] as const);
/** The desk as it is now. The track that is being changed gives its ground free, the thing in the hand does not count. */
export const gridNow = (open = -1, inHand = -1): Grid => layGrid(world.things, world.tracks.map((t, i) => (i === open ? [] : lineOf(t))), inHand);
