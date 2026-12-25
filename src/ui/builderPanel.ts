import { DESK_THINGS, type Thing } from '../builder/catalog';
import type { OwnTrack } from '../builder/store';
import { el } from './dom';
import { picture, thingThumb } from './thumbs';

// Buttons and cards around the desk while the player builds.
export type Act = 'new' | 'race' | 'edit' | 'delete' | 'ok' | 'again' | 'cancel' | 'turn' | 'away' | 'back';
/** Buttons on the right side for every situation, the most important one comes last. */
const LABELS: Record<Act, string> = { new: 'NEW TRACK', race: 'RACE', edit: 'EDIT', delete: 'DELETE', ok: 'OK', again: 'DRAW AGAIN', cancel: 'CANCEL', turn: 'TURN', away: 'REMOVE', back: 'MENU' };
const SIGNS: Record<Thing['kind'], string> = { road: 'RIDE OVER', jump: 'JUMP', wall: 'GO AROUND' };

export interface PanelState { hint: string; bad: boolean; acts: readonly Act[]; shelf: boolean; tracks: readonly OwnTrack[]; picked: number; open: number }
interface Handlers { act: (act: Act) => void; take: (thing: Thing) => void; pick: (index: number) => void; rename: (name: string) => void }
let on: Handlers;

interface Moment { held: boolean; fits: boolean; drawing: boolean; trouble: string | undefined; draft: boolean; picked: boolean; tracks: number }
/** One line that says what to do next. */
export function hintFor({ held, fits, drawing, trouble, draft, picked, tracks }: Moment): string {
  if (held) return fits ? 'DRAG IT TO ITS PLACE AND PRESS OK' : 'IT DOES NOT FIT HERE';
  if (drawing) return 'DRAW A LOOP. TWO FINGERS ZOOM';
  if (trouble) return trouble;
  if (draft) return 'LOOKS GOOD! PRESS OK';
  if (picked) return 'TAP THE NAME TO CHANGE IT';
  return tracks ? 'ADD THINGS OR DRAW ANOTHER TRACK' : 'PUT THINGS ON THE DESK, THEN DRAW A TRACK';
}

export function bindPanel(handlers: Handlers): void {
  on = handlers;
  el('#builder-back').onclick = () => on.act('back');
  el('#things').replaceChildren(...DESK_THINGS.map((thing) => {
    const card = document.createElement('button');
    card.className = 'option thing';
    card.setAttribute('aria-label', thing.name);
    const sign = Object.assign(document.createElement('i'), { textContent: SIGNS[thing.kind], className: thing.kind });
    card.append(picture(thingThumb(thing.id)), Object.assign(document.createElement('b'), { textContent: thing.name }), sign);
    card.onclick = () => on.take(thing);
    return card;
  }));
  el('#things').addEventListener('wheel', (e) => void (el('#things').scrollLeft += e.deltaY + e.deltaX), { passive: true });
  const name = el<HTMLInputElement>('#track-name');
  name.onchange = () => on.rename(name.value.trim());
  name.onkeydown = (e) => {
    e.stopPropagation(); // letters are not steering here
    if (e.key === 'Enter') name.blur();
  };
}

export function showPanel(on_: boolean): void {
  el('#builder').classList.toggle('hidden', !on_);
}

function plate(act: Act, main: boolean): HTMLElement {
  const button = document.createElement('button');
  button.className = `plate ${main ? 'long main' : 'mid'}`;
  button.dataset.act = act;
  button.textContent = LABELS[act];
  button.onclick = () => on.act(act);
  return button;
}

export function drawPanel({ hint, bad, acts, shelf, tracks, picked, open }: PanelState): void {
  const line = el('#builder-hint');
  line.textContent = hint;
  line.classList.toggle('bad', bad);
  el('#things').classList.toggle('hidden', !shelf);
  el('#builder-acts').replaceChildren(...acts.map((act, i) => plate(act, i === acts.length - 1)));
  const name = el<HTMLInputElement>('#track-name');
  name.classList.toggle('hidden', picked < 0 || open >= 0);
  if (document.activeElement !== name) name.value = tracks[picked]?.plan.name ?? '';
  const count = Math.max(tracks.length, open + 1);
  el('#builder-tracks').replaceChildren(...Array.from({ length: count }, (_, i) => {
    const track = tracks[i];
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.textContent = String(i + 1);
    chip.disabled = !track || open >= 0;
    chip.classList.toggle('active', i === (open >= 0 ? open : picked));
    chip.setAttribute('aria-label', track ? track.plan.name : 'New track');
    if (track) chip.style.setProperty('--paint', track.plan.color);
    chip.onclick = () => on.pick(i);
    return chip;
  }));
}
