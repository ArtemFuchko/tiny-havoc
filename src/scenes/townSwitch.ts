import { sound } from '../audio/sounds';
import { allMedals } from '../career/medals';
import { WORLDS, medalsIn, worldOf, type World } from '../career/worlds';
import { t, type Text } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import type { TownId } from '../town/plans';
import { townOpen } from '../town/plots';
import { TOWNS, moveTo, townNow } from '../town/which';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';

// From town to town: the name over the picture and the arrows beside it. A town that is still closed tells what it needs.
const NAMES: Record<TownId, Text> = { winter: 'WINTER TOWN', yard: 'YARD TOWN', jungle: 'JUNGLE TOWN' };
const LONG = 2600; // milliseconds that a closed town is explained
let alarm: ReturnType<typeof setTimeout>;

export function drawTownName(): void {
  clearTimeout(alarm);
  el('#town-name').innerHTML = `<b>${t(NAMES[townNow()])}</b><span>${iconImage('medal_cup')}${medalsIn(townNow())}</span>`;
}
/** Goes to the next town and tells whether that was possible. */
export function rideToTown(step: number): boolean {
  const id = TOWNS[(TOWNS.indexOf(townNow()) + step + TOWNS.length) % TOWNS.length] ?? townNow();
  if (id === townNow()) return false;
  if (townOpen(id)) {
    moveTo(id);
    sound('put');
    return true;
  }
  const { name, needs } = WORLDS.find((world) => world.id === id) as World;
  drawTownName();
  el('#town-name').textContent = t('{world} opens with {all} medals, you have {n}', { world: t(name), all: needs, n: allMedals() });
  alarm = setTimeout(drawTownName, LONG);
  return false;
}
/** A race takes the player to the town of its world: presents and hits count there, and the menu shows it afterwards. */
export function goWithRace(track: TrackPlan): void {
  const world = worldOf(track);
  const town = TOWNS.find((id) => id === world?.id);
  if (town && townOpen(town)) moveTo(town);
}
