import { isOfDay } from '../career/daily';
import { isBeginner } from '../career/gifts';
import { goalsOf, medalsOf } from '../career/medals';
import { worldOf } from '../career/worlds';
import type { ModeId } from '../core/types';
import { t, type Text } from '../i18n';
import type { TrackPlan } from '../maps/plan';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { worldPicture } from '../ui/thumbs';
import { PLACES, chosenMode, chosenTrack } from './world';

// The button beside PLAY: which track and mode comes next, and the way to choose another one.
const CLOSER = 5.6; // times the picture of the world is wider than the little window
const WIDE = 16 / 9;
const ABOVE = 0.045; // the thing of a place stands above its name

/** The part of the picture where a place lies, as the window sees it. */
function windowOn(x: number, y: number): string {
  const at = (share: number, size: number): number => Math.min(1, Math.max(0, (share * size - 0.5) / (size - 1))) * 100;
  return `${at(x / 100, CLOSER)}% ${at(y / 100 - ABOVE, CLOSER / WIDE)}%`;
}

/** A track with its place in the world, the mode and the medals of this car. */
export function trackCard(track: TrackPlan, mode: ModeId, car: string): string {
  const world = worldOf(track);
  const [x, y] = PLACES[world?.tracks.indexOf(track) ?? 0] ?? PLACES[0];
  const medals = medalsOf(car, track.name, mode).map((won, i) => iconImage(won ? `medal_${goalsOf(track, mode, car)[i]?.icon ?? 'cup'}` : 'medal_none')).join('');
  return `<i style="background:url(${worldPicture(world?.id ?? 'winter')}) ${windowOn(x, y)} / ${CLOSER * 100}% auto"></i><b>${t(track.name as Text)}</b><span>${iconImage(`mode_${mode}`)}${medals}</span>${isOfDay(track, mode) ? '<em>x2</em>' : ''}<u></u>`;
}

export function drawTrack(car: string): void {
  el('#track').classList.toggle('hidden', isBeginner());
  el('#track').innerHTML = trackCard(chosenTrack(), chosenMode(), car);
}

export function bindTrack(onOpen: () => void): void {
  el('#track').onclick = onOpen;
}
