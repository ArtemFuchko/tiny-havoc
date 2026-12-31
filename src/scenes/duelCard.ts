import { snapshot, type Parked } from '../core/snapshot';
import { state } from '../core/state';
import { nickNow, rename } from '../garage/nick';
import { lookOf } from '../garage/profile';
import { t, type Text } from '../i18n';
import { plan } from '../maps/track';
import { NAME, cleanName, duelNow, packDuel, setDuel, unpackDuel, type Duel } from '../modes/duel';
import { lastDrive } from '../modes/ghost';
import { accountName, hasAccounts, inviteLink, invitedWith, sendLink, watchInvites } from '../platform/share';
import { note } from '../platform/stats';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { carThumb } from '../ui/thumbs';
import { SPECS } from '../vehicles/specs';
import { raceClock } from './results';
import { parkedCar, showCar } from './showroom';

// Duels with friends. The same card shows a duel that has arrived with a link, and one that is being sent.
const WORD = 'duel'; // in the link
const LONG = 1600; // milliseconds to read that the link has been copied
let press: () => void = () => undefined;
let leave: () => void = () => undefined;

function show(title: string, text: string, { car, track, drive }: Pick<Duel, 'car' | 'track' | 'drive'>, button: string, onPress: () => void): void {
  el('#duel-title').textContent = title;
  el<HTMLImageElement>('#duel-car').src = carThumb(car);
  el('#duel-car').classList.remove('real');
  el('#duel-track').innerHTML = `${iconImage('mode_ghost')}<span>${t(track.name as Text)}</span><b>${raceClock(drive.time)}</b>`;
  el('#duel-text').textContent = text;
  el('#duel-back').textContent = t(el('#duel').classList.contains('arrived') ? 'MENU' : 'DONE');
  el('#duel-go').textContent = button;
  press = onPress;
  el('#duel').classList.remove('hidden');
}
const close = (): void => el('#duel').classList.add('hidden');

const [WIDE, HIGH] = [600, 400];
/** A real picture of the car takes the place of the toy on the card. */
function portray(place: Parked | null): void {
  if (place) el<HTMLImageElement>('#duel-car').src = snapshot(place, WIDE, HIGH).toDataURL('image/jpeg', 0.85);
  el('#duel-car').classList.toggle('real', !!place);
}

/** A friend has sent a link: his card is the first thing to be seen. `ready` is when cars can be drawn. */
export function greetDuel(ready: () => Promise<unknown>, onCar: (car: string) => void, onRace: (duel: Duel) => void): boolean {
  watchInvites(WORD);
  const text = invitedWith(WORD);
  const duel = text && unpackDuel(text);
  if (!duel) return false;
  note('duel', { step: 'opened' });
  onCar(duel.car); // the same for both, its place in the town is behind the card
  leave = () => onCar(duel.car); // in its own paint again
  el('#duel').classList.add('arrived');
  show(t('{name} challenges you!', { name: duel.name || t('A friend') }), t('Drive the same car beside your friend. Who is faster?'), duel, t('PLAY'), () => {
    close();
    setDuel(duel);
    onRace(duel);
  });
  const spec = SPECS.find(({ name }) => name === duel.car);
  if (spec) void ready().then(() => {
    if (el('#duel').classList.contains('hidden')) return;
    showCar(spec, null, duel.look); // it stands in the town while the card is open
    portray(parkedCar());
  });
  return true;
}

/** Only a drive to the finish can be sent, and in a duel only one that has won. */
export function offerDuel(): void {
  const duel = duelNow();
  const { player } = state;
  const drive = lastDrive();
  const button = el('#challenge');
  const can = !!player && !!drive && (!duel || player.time <= duel.drive.time);
  button.classList.toggle('hidden', !can);
  button.innerHTML = `${iconImage('mode_ghost')}<span>${t(duel ? 'STRIKE BACK' : 'CHALLENGE A FRIEND')}</span>`;
  if (duel) note('duel', { step: can ? 'won' : 'lost' });
}

async function send(car: string): Promise<void> {
  const drive = lastDrive();
  if (!drive) return;
  const typed = cleanName(el<HTMLInputElement>('#duel-name input').value);
  if (!hasAccounts) rename(typed);
  const link = inviteLink(WORD, packDuel({ car, track: plan, name: hasAccounts ? await accountName() : typed || nickNow(), look: lookOf(car), drive }));
  const told = { track: t(plan.name as Text), time: raceClock(drive.time) };
  const sent = await sendLink(duelNow() ? t('I have beaten your ghost in TINY HAVOC! {track}, {time}. Your turn!', told) : t('Can you beat my ghost in TINY HAVOC? {track}, {time}', told), link);
  if (sent === 'no') return;
  note('duel', { step: 'sent' });
  if (sent === 'sent') return close();
  const field = el<HTMLInputElement>('#duel-link');
  field.classList.toggle('hidden', sent !== 'failed');
  if (sent === 'failed') { // the player copies it himself
    field.value = link;
    field.select();
    return;
  }
  el('#duel-go').textContent = t('LINK COPIED!');
  setTimeout(close, LONG);
}

export function bindDuel(): void {
  const field = el<HTMLInputElement>('#duel-name input');
  field.maxLength = NAME;
  for (const input of [field, el('#duel-link')]) input.addEventListener('keydown', (e) => {
    e.stopPropagation(); // letters must not steer
    if ((e as KeyboardEvent).key === 'Enter') field.blur();
  });
  el('#duel-name').classList.toggle('hidden', hasAccounts);
  el('#duel-go').onclick = () => press();
  el('#duel-back').onclick = () => {
    close();
    leave();
    leave = () => undefined;
  };
  el('#challenge').onclick = () => {
    const [drive, car] = [lastDrive(), state.player?.spec.name];
    if (!drive || !car) return;
    el('#duel').classList.remove('arrived');
    el('#duel-link').classList.add('hidden');
    field.value = nickNow();
    show(t('CHALLENGE A FRIEND'), t('Your friend races against your ghost. Send the link!'), { car, track: plan, drive }, t('SEND'), () => void send(car));
    const { player } = state;
    if (player) portray({ x: player.x, y: player.y, z: player.z, turn: player.heading });
  };
}
