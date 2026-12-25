import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { LAPS, TRACK_LENGTH } from '../maps/track';
import { MAX_CHARGES } from '../weapons/abilities';
import { ABILITY_INFO } from './abilityInfo';
import { prepareCharge } from './charge';
import { el } from './dom';
import { drawMinimap } from './minimap';
import { dress } from './skins/dress';
import { iconImage } from './skins/icons';
import { pips } from './tags';

const shown = new Map<string, string>();
/** Runs `apply` only when the value has changed, the page is not touched in every frame. */
function when(key: string, value: string, apply: (value: string) => void): void {
  if (shown.get(key) === value) return;
  shown.set(key, value);
  apply(value);
}
const write = (id: string, text: string): void => when(id, text, () => (el(id).textContent = text));

/** Dresses the buttons in the style of the chosen car and puts its abilities on them. */
export function setupHud(player: Racer): void {
  const { name, action, super: ultimate } = player.spec;
  dress(name);
  prepareCharge(name);
  shown.clear();
  el('#action-button .knob').innerHTML = iconImage(action);
  el('#action-button').title = ABILITY_INFO[action].title;
  document.querySelectorAll('#super-button .knob').forEach((knob) => (knob.innerHTML = iconImage(ultimate)));
  el('#super-button').title = ABILITY_INFO[ultimate].title;
}

export function updateHud(player: Racer): void {
  const lap = Math.max(0, Math.floor(player.progress / TRACK_LENGTH));
  write('#position', String(standings().indexOf(player) + 1));
  write('#field', `/${state.racers.length}`);
  write('#lap', `${Math.min(LAPS, lap + 1)}/${LAPS}`);
  write('#speed', String(Math.round(Math.abs(player.speed) * 5)));
  when('armor', `${player.armor}|${player.shield > 0}`, () => {
    el('#armor').innerHTML = pips(player.armor, player.spec.armor);
    el('#armor').classList.toggle('shielded', player.shield > 0);
  });
  when('charges', String(player.charges), () => {
    el('#charges').innerHTML = pips(player.charges, MAX_CHARGES);
    el('#action-button').classList.toggle('used-up', player.charges === 0);
  });
  // The super is a grey copy of the button that fills with colour from the bottom.
  when('super', `${Math.round((1 - player.superMeter) * 100)}%`, (rest) => {
    el('#super-button').style.setProperty('--rest', rest);
    document.body.classList.toggle('super-ready', player.superMeter >= 1);
  });
  when('confused', String(player.confused > 0), (yes) => document.body.classList.toggle('confused', yes === 'true'));
  drawMinimap();
}

export function updateCountdown(seconds: number): void {
  const box = el('#countdown');
  const text = seconds > 0.35 ? String(Math.min(3, Math.ceil(seconds))) : 'GO!';
  box.classList.toggle('hidden', seconds <= 0);
  if (box.textContent !== text) box.replaceChildren(Object.assign(document.createElement('b'), { textContent: text })); // a new element starts the jump again
}
