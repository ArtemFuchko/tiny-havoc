import { firstToday, isOfDay, trackOfDay } from '../career/daily';
import { allMedals, goalsOf, medalsOf } from '../career/medals';
import { stepAfter, type Step } from '../career/onward';
import { WORLDS, fullCar, fullWorld, medalsOfCar, medalsOfWorld, modeOpen, trackOpen, wanted, worldDone, worldOf, worldOpen, type World } from '../career/worlds';
import { state } from '../core/state';
import type { ModeId } from '../core/types';
import { coins, rememberMap } from '../garage/profile';
import { t, type Text } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import { MODES, modeOf } from '../modes/modes';
import { LOOKS, animalOf } from '../secret/builds';
import { isCaught, printsOn } from '../secret/finds';
import { isHere, isNear } from '../secret/places';
import { el } from '../ui/dom';
import { fitRow } from '../ui/fit';
import { iconImage } from '../ui/skins/icons';
import { picture, tabToy, worldPicture } from '../ui/thumbs';

// The world from above: five places along a road, three medals under each, four modes and the way into the race.
/** Where the places stand on the picture of the world, in percent of its width and height. */
export const PLACES = [[20, 28], [46, 24], [23, 53], [49.5, 53], [79, 40]] as const;

const KEY_TIME = 1300; // milliseconds to read why the race starts

let world: World = WORLDS[0] as World;
let track: TrackPlan = world.tracks[0] as TrackPlan;
let mode: ModeId = 'race';
let car = '';
let onRace: () => void = () => undefined;

export const chosenTrack = (): TrackPlan => track;
export const chosenMode = (): ModeId => mode;

function choose(next: TrackPlan, nextMode = mode): void {
  world = worldOf(next) ?? world;
  track = next;
  mode = modeOpen(track, nextMode) || isOfDay(track, nextMode) ? nextMode : 'race';
  rememberMap(track.name);
  clearTimeout(going); // the player has chosen something else
  draw();
}

const open = (at: number): boolean => trackOpen(world, at) || trackOfDay().track === world.tracks[at];
const medals = (name: string, which: ModeId): string => medalsOf(car, name, which).map((won, i) => iconImage(won ? `medal_${goalsOf(track, which, car)[i]?.icon ?? 'cup'}` : 'medal_none')).join('');

/** Golden footprints where this car still has something to find, the penguin himself where it has caught him. */
function golden(plan: TrackPlan, id?: ModeId): string {
  const friend = LOOKS[animalOf(world.id)];
  if (isCaught(car, world.id)) return (id ? isHere(car, plan, id) : isNear(car, plan)) ? `<u>${iconImage(friend.icon)}</u>` : '';
  const tried = printsOn(car, plan);
  return tried && !(id && tried.includes(id)) ? `<u>${iconImage(friend.print)}</u>` : '';
}

/** The race that opens a place or a mode: the first one on the way there that can be driven now. */
function keyTo(at: number, id: ModeId): { plan: TrackPlan; id: ModeId } {
  const plan = world.tracks[at] as TrackPlan;
  if (!open(at)) return keyTo(at - 1, 'race');
  const before = MODES[MODES.findIndex((m) => m.id === id) - 1];
  return before && !modeOpen(plan, id) && !isOfDay(plan, id) ? keyTo(at, before.id) : { plan, id };
}
let going = 0;
/** Whoever taps a lock wants to open it, so it leads straight into the race where its key can be won. */
function openLock(at: number, id: ModeId, what: string): void {
  const { plan, id: first } = keyTo(at, id);
  choose(plan, first);
  tell(t(id === 'race' ? 'Race here to open {what}!' : 'Win a medal here to open {what}!', { what }));
  going = window.setTimeout(() => el('#go').click(), KEY_TIME);
}

function placeOf(plan: TrackPlan, at: number): HTMLElement {
  const [x, y] = PLACES[at] as readonly [number, number];
  const place = document.createElement('button');
  place.className = `pad${y < 35 ? ' high' : ''}${plan === track ? ' active' : ''}${open(at) ? '' : ' locked'}`;
  place.style.cssText = `left:${x}%;top:${y}%`;
  place.setAttribute('aria-label', plan.name);
  place.innerHTML = `<b>${t(plan.name as Text)}</b><span>${open(at) ? medals(plan.name, mode) : '<i class="lock"></i>'}</span>${trackOfDay().track === plan ? `<em>${t('TODAY x2')}</em>` : ''}${golden(plan)}`;
  place.onclick = () => (open(at) ? choose(plan) : openLock(at, 'race', t(plan.name as Text)));
  return place;
}

function modeButton(id: ModeId): HTMLElement {
  const button = document.createElement('button');
  const ready = modeOpen(track, id) || isOfDay(track, id);
  button.className = `mode ${id}${id === mode ? ' active' : ''}${ready ? '' : ' locked'}`;
  button.innerHTML = `${iconImage(`mode_${id}`)}<b>${t(modeOf(id).name)}</b>${isOfDay(track, id) ? '<em>x2</em>' : ''}${golden(track, id)}`;
  button.onclick = () => (ready ? choose(track, id) : openLock(world.tracks.indexOf(track), id, t(modeOf(id).name)));
  return button;
}

let quiet = 0;
/** A short word on why something is still closed. */
function tell(text: string): void {
  const box = el('#world-word');
  box.textContent = text;
  box.classList.remove('hidden');
  clearTimeout(quiet);
  quiet = window.setTimeout(() => box.classList.add('hidden'), 2200);
}

function draw(): void {
  el('#world-land').style.backgroundImage = `url(${worldPicture(world.id)})`;
  el('#world-places').replaceChildren(...world.tracks.map(placeOf));
  el('#world-modes').replaceChildren(...MODES.map(({ id }) => modeButton(id)));
  const won = medalsOf(car, track.name, mode);
  el('#world-goals').innerHTML = `<p><b>${t(modeOf(mode).name)}.</b> ${t(modeOf(mode).text)}</p><ul>${goalsOf(track, mode, car).map(({ icon, text }, i) => `<li class="${won[i] ? 'won' : ''}">${iconImage(`medal_${icon}`)}<span>${text}</span></li>`).join('')}</ul>`;
  fitRow(el('#world-goals ul'));
  el('#world-name').textContent = t(world.name);
  el('#world-car').innerHTML = `${iconImage('medal_cup')}<b>${medalsOfCar(car, world)}<i>/${fullCar(world)}</i></b><small>${car}</small>`;
  el('#world-all').innerHTML = `${iconImage(`trophy_${world.id}`)}<b>${medalsOfWorld(world)}<i>/${fullWorld(world)}</i></b><small>${t('all cars')}</small>`;
  el('#world-all').classList.toggle('done', worldDone(world));
  el('#world-coins').textContent = String(coins());
  el('#world-double').classList.toggle('hidden', !firstToday(car));
  document.querySelectorAll<HTMLElement>('#world .turn').forEach((b) => b.classList.toggle('hidden', WORLDS.length < 2));
}

function turn(step: number): void {
  const next = WORLDS[(WORLDS.indexOf(world) + step + WORLDS.length) % WORLDS.length] as World;
  const { track: ofDay } = trackOfDay();
  if (worldOpen(next)) choose(next.tracks[0] as TrackPlan);
  else if (next.tracks.includes(ofDay)) choose(ofDay); // the only one that can be raced there
  else tell(t('{world} opens with {all} medals, you have {n}', { world: t(next.name), all: next.needs, n: allMedals() }));
}

let lent: { track: TrackPlan; mode: ModeId } | null = null; // what the player had chosen before the hall has chosen for him
/** While the hall is open PLAY leads to the first medal that this car can win in its world. */
export function aimAtMedal(name: string, there: World): void {
  lent ??= { track, mode };
  const { track: next, mode: way } = wanted(name, there) ?? { track: there.tracks[0] ?? lent.track, mode: 'race' };
  [world, track, mode] = [worldOf(next) ?? world, next, way];
}
export function giveTrackBack(): void {
  if (!lent) return;
  [world, track, mode, lent] = [worldOf(lent.track) ?? world, lent.track, lent.mode, null];
}
const keep = (): void => void (lent = null); // it is his choice now

/** What a visit starts with, and what waits after a race. */
export function dealTrack(next: Step): void {
  [world, track, mode] = [worldOf(next.track) ?? world, next.track, next.mode];
}
/** `named` is the track that comes next; otherwise the chosen one, or for another car the nearest where it still misses a medal. */
export function openWorld(spec: string, named?: TrackPlan): void {
  keep();
  const other = spec !== car;
  car = spec;
  if (named) choose(named, state.mode);
  else {
    if (other && medalsOf(car, track.name, mode).every(Boolean)) dealTrack(stepAfter(track, car));
    choose(track, mode);
  }
  el('#world').classList.remove('hidden');
}
/** Straight into the race that is chosen, without the picture of the world. */
export function raceNow(spec: string): void {
  keep();
  car = spec;
  state.mode = mode;
  onRace();
}
/** It covers everything, so nothing behind it has to be drawn. */
export const isWorldShown = (): boolean => !el('#world').classList.contains('hidden');
export function closeWorld(): void {
  clearTimeout(going);
  el('#world').classList.add('hidden');
}

export function bindWorld(race: typeof onRace, back: () => void): void {
  onRace = race;
  for (const id of ['#world', '#overlay']) el(id).dataset.loading = t('LOADING...');
  el('#world-back').append(picture(tabToy('home', '')));
  el('#world-back').onclick = back;
  el('#go').onclick = () => raceNow(car);
  el('#world .turn.left').onclick = () => turn(-1);
  el('#world .turn.right').onclick = () => turn(1);
}
