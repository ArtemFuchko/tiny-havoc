import type { TrackPlan } from '../maps/plan';
import { layGrid, type Grid, type Line, type Placed } from './grid';

// What the player has built on the desk: things and up to five tracks. Lives in the browser, like the rest of the profile.
export const MOST_TRACKS = 5;
export const MOST_THINGS = 60;
/** `number` is all a player's track is called by; `drawn` is the line of the finger, the road is made from it again when things under it move. */
export interface OwnTrack { number: number; drawn: Line; plan: TrackPlan }
interface World { things: Placed[]; tracks: OwnTrack[] }

/** Building is hidden from players until it has a place in the game, `?build` brings it back. It is also the quickest way to try a new road. */
export const BUILDING = new URLSearchParams(location.search).has('build');

const KEY = 'tiny-havoc-desk';
const COLORS = ['#ff5fa4', '#3f9bff', '#4bbf58', '#a35bff', '#ff8a1e'] as const;

const NUMBERS = Array.from({ length: MOST_TRACKS }, (_, i) => i + 1);
/** Names are given by the game, nobody can type a rude one: the world and a number. Whose track it is says whose world it is. */
const nameOf = (number: number): string => `School desk ${number}`;
const freeNumber = (tracks: readonly OwnTrack[]): number => NUMBERS.find((n) => !tracks.some((t) => t.number === n)) ?? MOST_TRACKS;

/** Tracks of the first version had names typed by the player: they get a number, the rest keep theirs. */
function numbered(tracks: OwnTrack[]): OwnTrack[] {
  for (const track of tracks) track.number ??= NUMBERS.find((n) => nameOf(n) === track.plan.name) ?? 0;
  for (const track of tracks) {
    track.number ||= freeNumber(tracks);
    track.plan.name = nameOf(track.number);
  }
  return tracks.sort((a, b) => a.number - b.number);
}

function load(): World {
  try {
    const { things = [], tracks = [] } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<World>;
    return { things, tracks: numbered(tracks.slice(0, MOST_TRACKS)) };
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

export const things = (): readonly Placed[] => (BUILDING ? world.things : []);
export const ownTracks = (): readonly OwnTrack[] => (BUILDING ? world.tracks : []);
/** Puts a thing down in a new place, or takes it away. `index` is its old number, -1 for a new one. */
export function moveThing(index: number, to: Placed | null): void {
  world.things = [...world.things.filter((_, i) => i !== index), ...(to ? [to] : [])];
  save();
}
/** Keeps a new or changed track and says where it stands in the row now. */
export function keepTrack(track: OwnTrack): number {
  world.tracks = [...world.tracks.filter((t) => t.number !== track.number), track].sort((a, b) => a.number - b.number);
  save();
  return world.tracks.indexOf(track);
}
export function dropTrack(index: number): void {
  world.tracks.splice(index, 1);
  save();
}

/** The number that a track has or that a new one will get, the others never change theirs. */
export const numberAt = (index: number): number => world.tracks[index]?.number ?? freeNumber(world.tracks);
/** Name and colour of a track, for a new one the next that are free. */
export function lookAt(index: number): Pick<TrackPlan, 'name' | 'color'> {
  const known = world.tracks[index]?.plan.color;
  const taken = new Set(world.tracks.map(({ plan }) => plan.color));
  return { name: nameOf(numberAt(index)), color: known ?? COLORS.find((c) => !taken.has(c)) ?? COLORS[0] };
}

const lineOf = ({ plan }: OwnTrack): Line => plan.layout.map(([x, z]) => [x, z] as const);
/** The desk as it is now. The track that is being changed gives its ground free, the thing in the hand does not count. */
export const gridNow = (open = -1, inHand = -1): Grid => layGrid(world.things, world.tracks.map((t, i) => (i === open ? [] : lineOf(t))), inHand);
