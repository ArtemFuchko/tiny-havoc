import { sound } from '../audio/sounds';
import { boxes, isPresent, openBox } from '../career/box';
import { TIERS, stickerOf, stickerToy } from '../garage/stickers';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { picture, prizePicture } from '../ui/thumbs';

// A surprise box on the whole screen: a tap opens it, the next one goes on.
let after: () => void = () => undefined;
let opened = false;

function show(): void {
  opened = false;
  const more = boxes();
  el('#gift').className = 'closed';
  el('#gift-box').innerHTML = iconImage('box');
  el('#gift-prize').replaceChildren();
  el('#gift-title').textContent = isPresent() ? 'A PRESENT!' : more > 1 ? `${more} BOXES` : 'SURPRISE BOX';
  el('#gift-go').textContent = 'OPEN';
}

function open(): void {
  const prize = openBox();
  if (!prize) return close();
  opened = true;
  const card = el('#gift-prize');
  if ('coins' in prize) {
    card.style.setProperty('--tier', '#ffc21c');
    card.innerHTML = `<i class="coin"></i><b>+${prize.coins}</b>`;
    el('#gift-title').textContent = 'STARS!';
  } else if ('thing' in prize) {
    const { thing, car, stands } = prize;
    card.style.setProperty('--tier', '#7fd6ff');
    card.replaceChildren(picture(prizePicture(thing.id)), Object.assign(document.createElement('b'), { className: 'small', textContent: `${stands ? 'NOW IN' : 'WAITS IN'} ${car.toUpperCase()}'S GARAGE` }));
    el('#gift-title').textContent = thing.name;
  } else {
    const sticker = stickerOf(prize.sticker);
    const { name, color } = TIERS[sticker?.tier ?? 1];
    card.style.setProperty('--tier', color);
    card.replaceChildren(stickerToy(prize.sticker), Object.assign(document.createElement('b'), { textContent: name.toUpperCase() }));
    el('#gift-title').textContent = sticker?.name ?? '';
  }
  el('#gift-box').innerHTML = iconImage('boxopen');
  el('#gift').className = 'open';
  el('#gift-go').textContent = boxes() ? 'NEXT BOX' : 'NICE!';
  sound('buy');
  sound('ready');
}

function close(): void {
  el('#gift').className = 'hidden';
  after();
}

/** Opens all boxes one by one and then goes on with `next`; without boxes at once. */
export function openGifts(next: () => void): void {
  if (!boxes()) return next();
  after = next;
  show();
  sound('shield');
}

export function bindGifts(): void {
  const go = (): void => (!opened ? open() : boxes() ? show() : close());
  el('#gift-go').onclick = go;
  el('#gift-box').onclick = go;
}
