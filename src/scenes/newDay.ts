import { trackOfDay } from '../career/daily';
import { career, saveCareer } from '../career/store';
import { tasksOf, today } from '../career/tasks';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { taskRow } from './league';
import { trackCard } from './trackButton';
import { dealTrack } from './world';

// Whoever comes back on another day sees at once what waits: a present for the first race, a track with double stars, three tasks. Once a day, and never for a new player.
let car = '';

export function greet(name: string): void {
  if (!career.races || career.greeted === today() || career.giftDay === today()) return;
  car = name;
  const { track, mode } = trackOfDay();
  el('#day-gift').innerHTML = iconImage('box');
  el('#day-track').innerHTML = trackCard(track, mode, car);
  el('#day-tasks').innerHTML = tasksOf().map(taskRow).join('');
  el('#new-day').classList.remove('hidden');
}

function close(): void {
  career.greeted = today();
  saveCareer();
  el('#new-day').classList.add('hidden');
}

/** PLAY goes on where the player has stopped, the card of the track leads there. */
export function bindNewDay(race: () => void): void {
  el('#day-track').onclick = () => {
    close();
    dealTrack(trackOfDay());
    race();
  };
  el('#day-go').onclick = () => {
    close();
    race();
  };
  el('#day-later').onclick = close;
}
