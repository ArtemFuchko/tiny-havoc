import * as THREE from 'three';
import { cellAt, middleOf, type Grid, type Standing } from '../../builder/grid';
import { gridNow, ownTracks } from '../../builder/store';
import { buildGantry } from '../gantry';
import { spot, type Place, type Props } from '../kit';
import type { TrackPlan } from '../plan';
import { buildRoad } from '../road';
import { sparsely } from '../sweep';
import { plan, pointAt, useTrack } from '../track';
import { add, empty, within } from '../world';
import { buildDeck } from './deck';
import { layBorders, more, putPile, stackUnder, type Pile } from './pile';
import { TOP } from './room';
import { cuttingMat, paperMargin, paperSheet } from './surfaces';

// The part of the desk that the player builds. Two groups that can be made again at any time: things and roads.
let things = new THREE.Group();
let roads = new THREE.Group();
let draft = new THREE.Group();
let props: Props | null = null;
let used = ''; // name of the track that is raced on

/** All builders ask `track.ts` about the road, so another track is lent to them for a moment. */
export function lend(track: TrackPlan, work: () => void): void {
  const before = plan;
  if (track !== before) useTrack(track);
  work();
  if (track !== before) useTrack(before);
}

/** Paper, cardboard and the arch of the track that is in use. */
export function layRoad(): void {
  buildRoad({ asphalt: paperSheet, mat: cuttingMat, curb: paperMargin });
  buildDeck();
  buildGantry();
}

/** Puts one thing into any group, for the one in the player's hand. */
export function showThing(group: THREE.Object3D, standing: Standing): void {
  empty(group);
  if (props) within(group, () => putPile(props as Props, new Map([[standing.thing.prop, [placeOf(standing)]]])));
}

const placeOf = ({ thing, y, ...placed }: Standing): Place => {
  const [x, z] = middleOf(thing, placed);
  const a = (placed.turn * Math.PI) / 2;
  const [sx, sz] = [(thing.shift?.[0] ?? 0) * thing.size, (thing.shift?.[1] ?? 0) * thing.size];
  return spot(x + sx * Math.cos(a) + sz * Math.sin(a), y + TOP, z - sx * Math.sin(a) + sz * Math.cos(a), thing.size, placed.turn * 90);
};

/** Shows the things of this grid. */
export function showThings(grid: Grid): void {
  empty(things);
  if (!props) return;
  const pile: Pile = new Map();
  grid.standing.forEach((s) => more(pile, s.thing.prop, placeOf(s)));
  within(things, () => putPile(props as Props, pile));
}

/** Builds roads, `grid` tells what already carries them. The one that is being changed has a group of its own, because it is made again and again. */
export function showRoads(tracks: readonly TrackPlan[], grid: Grid, change = false): void {
  const group = change ? draft : roads;
  empty(group);
  for (const track of tracks) lend(track, () => within(group, () => {
    if (track.name === used) layRoad();
    else sparsely(layRoad);
    if (!props) return;
    const pile: Pile = new Map();
    layBorders(pile);
    stackUnder(pile, (metres) => {
      const p = pointAt(metres);
      const cell = cellAt(p.x, p.z);
      return cell >= 0 && ((grid.height[cell] as number) > p.y - 5 || !!grid.hurdle[cell]);
    });
    putPile(props, pile);
  }));
}

/** Another track of the same desk is in use now. */
export function useOwn({ name }: TrackPlan): void {
  const own = ownTracks().some((t) => t.plan.name === name);
  if (used === (own ? name : '')) return;
  used = own ? name : '';
  if (props) showRoads(ownTracks().map((t) => t.plan), gridNow());
}

/** Called with every new desk; the models are the ones the desk itself has loaded. */
export function buildOwn(loaded: Props): void {
  props = loaded;
  [things, roads, draft] = [add(new THREE.Group()), add(new THREE.Group()), add(new THREE.Group())];
  const grid = gridNow();
  showThings(grid);
  showRoads(ownTracks().map((t) => t.plan), grid);
}
