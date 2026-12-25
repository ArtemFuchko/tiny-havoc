import { DESK_THINGS, type Thing } from '../builder/catalog';
import { MOST_TRACKS, numberAt, type OwnTrack } from '../builder/store';
import { touchMode } from '../core/input';
import { el } from './dom';
import { bindShelf } from './shelf';
import { picture, thingThumb } from './thumbs';

// Buttons and cards around the desk while the player builds.
export type Act = 'new' | 'race' | 'edit' | 'delete' | 'ok' | 'again' | 'cancel' | 'turn' | 'away' | 'back';
/** Buttons on the right side for every situation, the most important one comes last. */
const LABELS: Record<Act, string> = { new: 'NEW TRACK', race: 'RACE', edit: 'EDIT', delete: 'DELETE', ok: 'OK', again: 'DRAW AGAIN', cancel: 'CANCEL', turn: 'TURN', away: 'REMOVE', back: 'MENU' };
const KEYS: Partial<Record<Act, string>> = { cancel: 'ESC', turn: 'R', away: 'DEL' };
const SIGNS: Record<Thing['kind'], string> = { road: 'RIDE OVER', jump: 'JUMP', wall: 'GO AROUND' };

export interface PanelState { hint: string; bad: boolean; acts: readonly Act[]; shelf: boolean; tracks: readonly OwnTrack[]; picked: number; open: number }
interface Handlers {
  act: (act: Act) => void;
  take: (thing: Thing, at?: [x: number, y: number]) => void; // tapped, or pulled out to a place on the screen
  carry: (x: number, y: number) => void;
  back: () => void; // dropped on the shelf again
  pick: (index: number) => void;
}
let on: Handlers;

interface Moment { held: boolean; fits: boolean; fresh: boolean; drawing: boolean; open: boolean; trouble: string | undefined; draft: boolean; picked: string | undefined; tracks: number }
/** One line that says what to do next, or the name of the chosen track. */
export function hintFor({ held, fits, drawing, trouble, draft, picked, tracks }: Moment): string {
  if (held) return fits ? 'DRAG IT TO ITS PLACE' : 'IT DOES NOT FIT HERE';
  if (drawing) return touchMode ? 'DRAW A LOOP. TWO FINGERS ZOOM' : 'DRAW A LOOP, OR DRIVE THE PEN WITH LEFT AND RIGHT';
  if (trouble) return trouble;
  if (draft) return 'LOOKS GOOD! PRESS OK';
  if (picked) return picked;
  return tracks ? 'ADD THINGS OR DRAW ANOTHER TRACK' : 'PUT THINGS HERE, THEN DRAW A TRACK';
}

export function actsFor({ held, fresh, drawing, open, trouble, picked, tracks }: Moment): Act[] {
  if (held) return [fresh ? 'cancel' : 'away', 'turn', 'ok'];
  if (drawing) return touchMode ? ['cancel'] : ['cancel', 'ok']; // a pen that is driven with the keys can stop anywhere
  if (open) return trouble ? ['cancel', 'again'] : ['cancel', 'again', 'ok'];
  if (picked) return ['delete', 'edit', 'race'];
  return tracks < MOST_TRACKS ? ['new'] : [];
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
  const thingOn = (card: HTMLElement): Thing => DESK_THINGS[[...el('#things').children].indexOf(card)] as Thing;
  bindShelf(el('#things'), { take: (card, x, y) => on.take(thingOn(card), [x, y]), move: on.carry, back: on.back });
}

export function showPanel(on_: boolean): void {
  el('#builder').classList.toggle('hidden', !on_);
}

function plate(act: Act, main: boolean): HTMLElement {
  const button = document.createElement('button');
  button.className = `plate ${main ? 'long main' : 'mid'}`;
  button.dataset.act = act;
  button.dataset.hint = main ? 'SPACE' : KEYS[act] ?? '';
  button.textContent = LABELS[act];
  button.onclick = () => on.act(act);
  return button;
}

export function drawPanel({ hint, bad, acts, shelf, tracks, picked, open }: PanelState): void {
  const line = el('#builder-hint');
  line.textContent = hint;
  line.classList.toggle('bad', bad);
  el('#things').classList.toggle('hidden', !shelf);
  el('#builder-acts').replaceChildren(...acts.map((act, i) => plate(act, i === acts.length - 1 && act !== 'cancel' && act !== 'again')));
  // A new track stands at its number right away: 3 comes between 2 and 4.
  const row = Array.from({ length: Math.max(tracks.length, open + 1) }, (_, i) => i).sort((a, b) => numberAt(a) - numberAt(b));
  el('#builder-tracks').replaceChildren(...row.map((i) => {
    const track = tracks[i];
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.textContent = String(numberAt(i));
    chip.disabled = !track || open >= 0;
    chip.classList.toggle('active', i === (open >= 0 ? open : picked));
    chip.setAttribute('aria-label', track ? track.plan.name : 'New track');
    if (track) chip.style.setProperty('--paint', track.plan.color);
    chip.onclick = () => on.pick(i);
    return chip;
  }));
}
