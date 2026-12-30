import { STEPS, anyUnveiling, markSeen, stepOf, unveilings, wayOn } from '../career/hall';
import { WORLDS, medalsOfCar, worldOpen, type World } from '../career/worlds';
import { sound } from '../audio/sounds';
import { closeHall, isHall, showHall, showNew } from '../hall/room';
import { t } from '../i18n';
import { LOOKS, animalOf } from '../secret/builds';
import { allCaught } from '../secret/finds';
import { askForParade } from '../secret/parade';
import { el } from '../ui/dom';
import { option } from '../ui/option';
import { iconImage } from '../ui/skins/icons';

// The HALL tab: a card about the statue of the chosen car on the right, a room for every world on the shelf. New statues show themselves one after another.
const AT_ONCE = 3; // so many are unveiled in one visit, the others simply stand there
const BREATH = 1300; // milliseconds between two of them
const FIRST = STEPS[0]?.from ?? 5;

let room = WORLDS[0] as World;
let shown = 0; // unveiled in this visit
let next = 0;
let pick: (car: string) => void = () => undefined;

/** Four plaques; what is won shines, the next one fills up from below. */
function plaques(car: string): string {
  const step = stepOf(car, room);
  const share = wayOn(car, room)?.share ?? 0;
  return `<div class="plaques">${STEPS.map(({ metal, name }, i) => `<i class="${metal}${i < step ? ' won' : ''}" style="--share:${i === step ? Math.round(share * 100) : 0}%" title="${t(name)}"></i>`).join('')}</div>`;
}
/** The first statue needs few medals, so every one of them is seen. */
const sockets = (car: string): string => `<div class="sockets">${Array.from({ length: FIRST }, (_, i) => iconImage(i < medalsOfCar(car, room) ? 'medal_cup' : 'medal_none')).join('')}</div>`;

function drawCard(car: string): void {
  const step = stepOf(car, room);
  const words = t(STEPS[step - 1]?.name ?? 'A statue waits under the cloth');
  el('#info').innerHTML = `<h2 class="card-title">${car}</h2><p class="statue">${words}</p>${step ? plaques(car) : sockets(car)}<p class="hint">${step === STEPS.length ? t('Every medal of this world!') : t('Medals in {world} make it grow', { world: t(room.name) })}</p>`;
}

/** Buttons step aside while something is unveiled. */
const curtain = (up: boolean): boolean => el('#overlay').classList.toggle('ceremony', up);

/** Shows what is new: the chosen car first, then the others. */
function unveilNext(car: string): void {
  clearTimeout(next);
  const waiting = unveilings(room);
  if (!waiting.length || !isHall()) return;
  if (shown >= AT_ONCE) {
    waiting.forEach((one) => markSeen(one, room));
    return pick(car); // draws the room again
  }
  if (!waiting.includes(car)) {
    next = window.setTimeout(() => pick(waiting[0] as string), shown ? BREATH : 500);
    return;
  }
  const inRoom = room;
  const started = showNew(() => {
    shown++;
    curtain(false);
    markSeen(car, inRoom);
    el('[data-tab=hall]').classList.toggle('waiting', anyUnveiling());
    if (isHall()) next = window.setTimeout(() => unveilNext(car), BREATH);
  });
  curtain(started);
  if (!started) next = window.setTimeout(() => unveilNext(car), 400); // its files are still on their way
}

/** Beats the golden drum: all golden animals of this world march through the town. */
function paradeCard(): HTMLElement {
  const button = option('Parade', false, '#ffb52a', () => {
    sound('caught');
    askForParade(room.id);
    el('[data-tab=town]').click();
  });
  button.innerHTML = `${iconImage(LOOKS[animalOf(room.id)].icon)}<b>${t('PARADE')}</b>`;
  return button;
}

/** Opens the tab or draws it for another car; returns the rooms for the shelf. `onPick` changes the chosen car. */
export function openHallTab(car: string, onPick: (car: string) => void, refresh: () => void): HTMLElement[] {
  pick = onPick;
  if (!isHall()) room = WORLDS.find((world) => unveilings(world).length) ?? room; // where something waits
  drawCard(car);
  void showHall(room, car).then(() => unveilNext(car));
  const open = WORLDS.filter(worldOpen);
  const drum = allCaught(room.id) ? [paradeCard()] : [];
  return [...(open.length < 2 ? [] : open).map((world) => {
    const button = option(world.name, world === room, { winter: '#4a7de0', yard: '#e0a14a', jungle: '#3fae4a' }[world.id], () => {
      if (world !== room) sound('choose');
      room = world;
      shown = 0;
      refresh();
    });
    button.innerHTML = `${iconImage(`trophy_${world.id}`)}<b>${t(world.name).toUpperCase()}</b>`;
    return button;
  }), ...drum];
}

export function leaveHallTab(): void {
  curtain(false);
  clearTimeout(next);
  shown = 0;
  closeHall();
}
