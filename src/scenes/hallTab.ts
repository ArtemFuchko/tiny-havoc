import { STEPS, anyUnveiling, markSeen, seenStep, stepOf, unveilings, wayOn } from '../career/hall';
import { WORLDS, medalsOfCar, worldOpen, type World } from '../career/worlds';
import { sound } from '../audio/sounds';
import { view } from '../core/renderer';
import { closeHall, isCovered, isHall, poke, showHall, uncover, underFinger } from '../hall/room';
import type { Area } from '../hall/view';
import { t } from '../i18n';
import { LOOKS, animalOf } from '../secret/builds';
import { allCaught } from '../secret/finds';
import { askForParade } from '../secret/parade';
import { el } from '../ui/dom';
import { option } from '../ui/option';
import { iconImage } from '../ui/skins/icons';
import { aimAtMedal, giveTrackBack } from './world';

// The HALL tab: all eight cars of a world at once. A tap brings one of them close, with a small plate about its statue; a cloth is pulled off with a finger.
const LOOKS_AROUND = 1700; // milliseconds before the camera goes to a car that waits under its cloth
const PATIENCE = 5000; // then the first cloth flies off by itself
const BREATH = 1500; // between two of them
const FIRST = STEPS[0]?.from ?? 5;

let room = WORLDS[0] as World;
let chosen = '';
let near = false;
let alone = true; // the first cloth of a visit does not need a finger
let next = 0;
let pulling = false; // all buttons step aside meanwhile
let pick: (car: string) => void = () => undefined;

/** Four plaques; what the player has seen shines, the next one fills up from below. */
function plaques(car: string): string {
  const step = seenStep(car, room);
  return `<div class="plaques">${STEPS.map(({ metal, name }, i) => `<i class="${metal}${i < step ? ' won' : ''}" style="--share:${i === step ? Math.round(wayOn(car, room) * 100) : 0}%" title="${t(name)}"></i>`).join('')}</div>`;
}
/** The first statue needs few medals, so every one of them is seen. */
const sockets = (car: string): string => `<div class="sockets">${Array.from({ length: FIRST }, (_, i) => iconImage(i < medalsOfCar(car, room) ? 'medal_cup' : 'medal_none')).join('')}</div>`;

function drawPlate(): void {
  const step = stepOf(chosen, room);
  const covered = unveilings(room).includes(chosen);
  const words = covered ? t('A statue waits under the cloth') : step ? t(STEPS[step - 1]?.name ?? 'Wooden statue') : t('Medals in {world} make it grow', { world: t(room.name) });
  el('#info').innerHTML = near ? `<h2 class="card-title">${chosen}</h2><p class="statue">${words}</p>${step ? plaques(chosen) : sockets(chosen)}${step === STEPS.length && !covered ? `<p class="hint">${t('Every medal of this world!')}</p>` : ''}` : '';
  el('#overlay').classList.toggle('near', near);
}

/** The part of the screen that no button covers. Close to a car its plate takes the right side. */
function free(): Area {
  const box = (sel: string): DOMRect => el(sel).getBoundingClientRect();
  const [tabs, head, start] = [box('.tabs'), box('#overlay header'), box('#start')];
  if (pulling) return { left: view.width * 0.2, top: view.height * 0.12, right: view.width * 0.8, bottom: view.height * 0.94 };
  const edge = view.width - start.right;
  return near
    ? { left: tabs.right + view.width * 0.07, top: head.bottom + 4, right: box('#info').left - view.width * 0.07, bottom: view.height * 0.83 }
    : { left: tabs.right + 6, top: head.bottom - view.height * 0.02, right: view.width - Math.max(8, edge * 0.5), bottom: view.height * 0.84 };
}

const curtain = (up: boolean): boolean => el('#overlay').classList.toggle('ceremony', (pulling = up));

/** Pulls the cloth off the car that is close; `aside` is where the finger went, -1 to 1. */
function pull(aside: number): void {
  clearTimeout(next);
  const [car, world] = [chosen, room];
  if (!uncover(aside, () => {
    curtain(false);
    markSeen(car, world);
    alone = false;
    el('[data-tab=hall]').classList.toggle('waiting', anyUnveiling());
    if (!isHall()) return;
    drawPlate();
    next = window.setTimeout(seek, BREATH);
  })) next = window.setTimeout(seek, 400); // its files are still on their way
  else curtain(true);
}

/** Goes to the next car whose statue waits under a cloth, the chosen one first. */
function seek(): void {
  clearTimeout(next);
  const waiting = unveilings(room);
  if (!isHall() || !waiting.length) return;
  const car = waiting.includes(chosen) ? chosen : (waiting[0] as string);
  if (car !== chosen || !near) goTo(car);
  if (alone) next = window.setTimeout(() => pull(0.6), PATIENCE);
}

function goTo(car: string): void {
  clearTimeout(next);
  near = true;
  sound('choose');
  pick(car); // draws the tab again
}
/** Back to where all of them are seen. */
export function stepBack(): boolean {
  if (!near) return false;
  clearTimeout(next);
  near = false;
  pick(chosen);
  return true;
}

/** Beats the golden drum: all golden animals of this world march through the town. */
function parade(): void {
  sound('caught');
  askForParade(room.id);
  el('[data-tab=town]').click();
}
function paradeCard(): HTMLElement {
  const button = option('Parade', false, '#ffb52a', parade);
  button.innerHTML = `${iconImage(LOOKS[animalOf(room.id)].icon)}<b>${t('PARADE')}</b>`;
  return button;
}

/** Opens the tab or draws it for another car; returns the halls for the shelf. `onPick` changes the chosen car. */
export function openHallTab(car: string, onPick: (car: string) => void, refresh: () => void): HTMLElement[] {
  pick = onPick;
  const opens = !isHall();
  if (opens) {
    [room, near, alone] = [WORLDS.find((world) => unveilings(world).length) ?? room, false, true]; // where something waits
  } else if (car !== chosen) near = true;
  chosen = car;
  aimAtMedal(car, room); // PLAY leads to where this car still has something to win here
  drawPlate();
  void showHall(room, car, near, free).then(() => {
    if (!opens) return;
    drawPlate();
    next = window.setTimeout(seek, LOOKS_AROUND);
  });
  const open = WORLDS.filter(worldOpen);
  const drum = allCaught(room.id) ? [paradeCard()] : [];
  return [...(open.length < 2 ? [] : open).map((world) => {
    const button = option(world.name, world === room, { winter: '#4a7de0', yard: '#e0a14a', jungle: '#3fae4a' }[world.id], () => {
      if (world === room) return void stepBack();
      sound('choose');
      [room, near, alone] = [world, false, true];
      clearTimeout(next);
      next = window.setTimeout(seek, LOOKS_AROUND);
      refresh();
    });
    button.innerHTML = `${iconImage(`trophy_${world.id}`)}<b>${t(world.name).toUpperCase()}</b>`;
    return button;
  }), ...drum];
}

export function tapHall(x: number, y: number): void {
  const who = underFinger(x, y);
  if (who === 'giant') return poke(who);
  if (!who) return void stepBack();
  if (near && who === chosen && isCovered(who)) return pull(0.5);
  poke(who);
  if (!near || who !== chosen) goTo(who);
}
/** A finger went across the picture: it takes the cloth along, otherwise it brings the next car. Returns the step. */
export function swipeHall(across: number): number {
  if (!near) return 0;
  if (!isCovered(chosen)) return across < 0 ? 1 : -1;
  pull(Math.max(-1, Math.min(1, across / 90)));
  return 0;
}

export function leaveHallTab(): void {
  if (!isHall()) return;
  curtain(false);
  clearTimeout(next);
  near = false;
  el('#overlay').classList.remove('near');
  giveTrackBack();
  closeHall();
}
