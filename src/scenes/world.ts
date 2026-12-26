import { firstToday, isOfDay, trackOfDay } from '../career/daily';
import { allMedals, goalsOf, medalsOf } from '../career/medals';
import { WORLDS, fullCar, fullWorld, medalsOfCar, medalsOfWorld, modeOpen, nextTrack, trackOpen, worldDone, worldOf, worldOpen, type World } from '../career/worlds';
import { state } from '../core/state';
import type { ModeId } from '../core/types';
import { coins, rememberMap } from '../garage/profile';
import type { TrackPlan } from '../maps/plan';
import { MODES, modeOf } from '../modes/modes';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { picture, tabToy, worldPicture } from '../ui/thumbs';

// The world from above: five places along a road, three medals under each, four modes and the way into the race.
/** Where the places stand on the picture of the world, in percent of its width and height. */
const PLACES = [[20, 28], [46, 24], [23, 53], [49.5, 53], [79, 40]] as const;

let world: World = WORLDS[0] as World;
let track: TrackPlan = world.tracks[0] as TrackPlan;
let mode: ModeId = 'race';
let car = '';
let onRace: () => void = () => undefined;

export const chosenTrack = (): TrackPlan => track;

function choose(next: TrackPlan, nextMode = mode): void {
  world = worldOf(next) ?? world;
  track = next;
  mode = modeOpen(track, nextMode) || isOfDay(track, nextMode) ? nextMode : 'race';
  rememberMap(track.name);
  draw();
}

const open = (at: number): boolean => trackOpen(world, at) || trackOfDay().track === world.tracks[at];
const medals = (name: string, which: ModeId): string => medalsOf(car, name, which).map((won, i) => iconImage(won ? `medal_${goalsOf(track, which, car)[i]?.icon ?? 'cup'}` : 'medal_none')).join('');

function placeOf(plan: TrackPlan, at: number): HTMLElement {
  const [x, y] = PLACES[at] as readonly [number, number];
  const place = document.createElement('button');
  place.className = `pad${plan === track ? ' active' : ''}${open(at) ? '' : ' locked'}`;
  place.style.cssText = `left:${x}%;top:${y}%`;
  place.setAttribute('aria-label', plan.name);
  place.innerHTML = `<b>${plan.name}</b><span>${open(at) ? medals(plan.name, mode) : '<i class="lock"></i>'}</span>${trackOfDay().track === plan ? '<em>TODAY x2</em>' : ''}`;
  place.onclick = () => (open(at) ? choose(plan) : tell(`Win a medal on ${world.tracks[at - 1]?.name ?? 'the track before'} first`));
  return place;
}

function modeButton(id: ModeId): HTMLElement {
  const button = document.createElement('button');
  const ready = modeOpen(track, id) || isOfDay(track, id);
  button.className = `mode ${id}${id === mode ? ' active' : ''}${ready ? '' : ' locked'}`;
  button.innerHTML = `${iconImage(`mode_${id}`)}<b>${modeOf(id).name}</b>${isOfDay(track, id) ? '<em>x2</em>' : ''}`;
  button.onclick = () => {
    if (ready) return choose(track, id);
    const before = MODES[MODES.findIndex((m) => m.id === id) - 1];
    tell(`Win a medal in ${before?.name.toLowerCase()} on this track first`);
  };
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
  el('#world-goals').innerHTML = `<b>${track.name}, ${modeOf(mode).name.toLowerCase()}</b><p>${modeOf(mode).text}</p><ul>${goalsOf(track, mode, car).map(({ icon, text }, i) => `<li class="${won[i] ? 'won' : ''}">${iconImage(`medal_${icon}`)}<span>${text}</span></li>`).join('')}</ul>`;
  el('#world-name').textContent = world.name;
  el('#world-car').innerHTML = `${iconImage('medal_cup')}<b>${medalsOfCar(car, world)}<i>/${fullCar(world)}</i></b><small>${car}</small>`;
  el('#world-all').innerHTML = `${iconImage(`trophy_${world.id}`)}<b>${medalsOfWorld(world)}<i>/${fullWorld(world)}</i></b><small>all cars</small>`;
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
  else tell(`${next.name} opens with ${next.needs} medals, you have ${allMedals()}`);
}

/** `named` is a track from the address; otherwise the last one, or the first that still has medals to win. */
export function openWorld(spec: string, named?: TrackPlan): void {
  const other = spec !== car;
  car = spec;
  if (named) choose(named, state.mode);
  else choose(other && medalsOf(car, track.name, mode).every(Boolean) ? nextTrack(car) : track, mode);
  el('#world').classList.remove('hidden');
}
/** It covers everything, so nothing behind it has to be drawn. */
export const isWorldShown = (): boolean => !el('#world').classList.contains('hidden');
export const closeWorld = (): void => el('#world').classList.add('hidden');

export function bindWorld(race: typeof onRace, back: () => void): void {
  onRace = race;
  el('#world-back').append(picture(tabToy('home', '')));
  el('#world-back').onclick = back;
  el('#go').onclick = () => {
    state.mode = mode;
    onRace();
  };
  el('#world .turn.left').onclick = () => turn(-1);
  el('#world .turn.right').onclick = () => turn(1);
}
