import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { pace } from '../core/pace';
import { goalsOf, medalsOf } from '../career/medals';
import { t } from '../i18n';
import { LAPS, RACE, TRACK_LENGTH, plan } from '../maps/track';
import { HUNT_TIME } from '../modes/modes';
import { MAX_CHARGES, aimsBack } from '../weapons/abilities';
import { ABILITY_INFO } from './abilityInfo';
import { prepareCharge } from './charge';
import { el } from './dom';
import { charm } from './glass';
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
  el('#action-button').title = t(ABILITY_INFO[action].title);
  document.querySelectorAll('#super-button .knob').forEach((knob) => (knob.innerHTML = iconImage(ultimate)));
  el('#super-button').title = t(ABILITY_INFO[ultimate].title);
}

const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
/** The plate under the map: laps, the way that is left, or the time. */
function stage(player: Racer): readonly [word: string, value: string] {
  if (state.mode === 'hunt') return [t('TIME'), clock(Math.max(0, Math.ceil(HUNT_TIME - state.elapsed)))];
  if (state.mode === 'knockout') return [t('BOOM'), String(Math.max(0, Math.ceil(state.fuse)))];
  if (state.mode === 'ghost') return ['', `${clock(state.elapsed)}.${Math.floor((state.elapsed * 10) % 10)}`];
  if (LAPS < 2 && plan.finish) return ['', `${Math.max(0, Math.round((RACE - player.progress) / 10) * 10)} M`];
  return [t('LAP'), `${Math.min(LAPS, Math.max(0, Math.floor(player.progress / TRACK_LENGTH)) + 1)}/${LAPS}`];
}

/** What is still missing for the medals that can be counted during the race. */
function drawGoals(player: Racer): void {
  const now = { place: 0, hits: player.hits, crates: state.deeds.crates, time: Infinity };
  const won = medalsOf(player.spec.name, plan.name, state.mode);
  const rows = goalsOf(plan, state.mode, player.spec.name).flatMap((goal, i) => (goal.icon === 'target' || goal.icon === 'crate') && !won[i]
    ? [`<span class="${goal.met(now) ? 'met' : ''}">${iconImage(`medal_${goal.icon}`)}${Math.min(goal.need, goal.have(now))}/${goal.need}</span>`] : []);
  when('goals', rows.join(''), (html) => (el('#goals').innerHTML = html));
}

export function updateHud(player: Racer): void {
  const [word, value] = stage(player);
  const place = standings().indexOf(player) + 1;
  const field = state.racers.filter((car) => !car.out).length; // in a knockout fewer and fewer
  write('#position', String(place));
  write('#field', `/${field}`);
  // The last one blows up next, so that has to be seen without counting.
  when('doomed', String(state.mode === 'knockout' && place === field && field > 1), (yes) => el('.place').classList.toggle('doomed', yes === 'true'));
  write('#lap-word', word);
  write('#lap', value);
  drawGoals(player);
  write('#speed', String(Math.round((Math.abs(player.speed) * 5) / pace.now)));
  when('armor', `${player.armor}|${player.shield > 0}`, () => {
    el('#armor').innerHTML = pips(player.armor, player.spec.armor);
    el('#armor').classList.toggle('shielded', player.shield > 0);
  });
  when('charges', String(player.charges), () => {
    el('#charges').innerHTML = pips(player.charges, MAX_CHARGES);
    el('#action-button').classList.toggle('used-up', player.charges === 0);
  });
  when('back', String(aimsBack(player)), (yes) => el('#action-button').classList.toggle('back', yes === 'true'));
  // The super is a grey copy of the button that fills with colour from the bottom.
  when('super', `${Math.round((1 - player.superMeter) * 100)}%`, (rest) => el('#super-button').style.setProperty('--rest', rest));
  when('ready', String(player.superMeter >= 1), (yes) => document.body.classList.toggle('super-ready', yes === 'true'));
  when('confused', String(player.confused > 0), (yes) => charm(yes === 'true'));
  drawMinimap();
}

export function updateCountdown(seconds: number): void {
  const box = el('#countdown');
  const text = seconds > 0.35 ? String(Math.min(3, Math.ceil(seconds))) : 'GO!';
  box.classList.toggle('hidden', seconds <= 0);
  if (box.textContent !== text) box.replaceChildren(Object.assign(document.createElement('b'), { textContent: text })); // a new element starts the jump again
}
