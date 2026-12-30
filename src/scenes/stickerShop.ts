import { buySticker, changeLook, coins, lookOf, ownedStickers, owns, type Look, type Spot } from '../garage/profile';
import { PACKS } from '../garage/packs';
import { TIERS, stickerOf, stickerToy, type StickerId } from '../garage/stickers';
import { sound } from '../audio/sounds';
import { language, t, type Text } from '../i18n';
import { platform } from '../platform';
import { townNow } from '../town/which';
import { LOOKS, animalOf } from '../secret/builds';
import { isCaught, letRide, rides } from '../secret/finds';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { picture, tabToy } from '../ui/thumbs';
import { SPECS } from '../vehicles/specs';
import { offerFor, payButton, watchButton } from './offer';

// The STYLE tab: two toys on the right choose what lies on the shelf below the car, paint or stickers. Here are the stickers: packs over the shelf, trying one on, paying for it on a card.
const MINE = 'mine';
export type Kind = 'paint' | 'stickers';
let kind: Kind = 'paint';
let spot: Spot = 'hood';
let pack = PACKS[0]?.id ?? MINE;
let trying: StickerId | null = null; // on the car, but not paid for

export const shopSpot = (): Spot => spot;
export const shopKind = (): Kind => kind;
export const stopTrying = (): void => void (trying = null);

/** What the car wears in the menu: its own look plus the sticker that is being tried on. */
export const wearing = (car: string): Look => (trying ? { ...lookOf(car), [spot]: trying } : lookOf(car));

/** The packs of the cars have their names, which are the same everywhere. */
const packName = (name: string): string => (SPECS.some((car) => car.name === name) ? name : t(name as Text));

function packStrip(refresh: () => void): void {
  const strip = el('#shelves');
  const chip = (id: string, name: string, color: string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-label', name);
    button.style.setProperty('--paint', color);
    button.classList.toggle('active', id === pack);
    button.onclick = () => {
      pack = id;
      refresh();
    };
    return button;
  };
  const kept = strip.scrollLeft;
  strip.replaceChildren(chip(MINE, `${t('MY STICKERS')} ${ownedStickers().length}`, '#d9d2ea'), ...PACKS.map(({ id, name, color }) => chip(id, packName(name), color)));
  strip.scrollLeft = kept;
}

function option(id: StickerId | null, car: string, refresh: () => void): HTMLElement {
  const sticker = id ? stickerOf(id) : undefined;
  const button = document.createElement('button');
  const worn = lookOf(car)[spot] ?? null;
  const paid = !id || owns(id);
  button.className = `option sticker ${paid ? '' : 'on-sale'}`; // what is already owned has no price and no place for it
  button.classList.toggle('active', trying ? trying === id : worn === id);
  button.setAttribute('aria-label', sticker?.name ?? 'No sticker');
  if (!sticker || !id) button.textContent = t('NONE');
  else {
    button.style.setProperty('--tier', TIERS[sticker.tier].color);
    button.append(stickerToy(id));
    if (!paid) {
      const tag = document.createElement('b');
      const gift = sticker.tier === 0 && platform.videos();
      tag.className = gift ? 'video' : 'price';
      tag.textContent = gift ? t('FREE') : String(sticker.price);
      button.append(tag);
    }
  }
  button.onclick = () => {
    trying = id && !owns(id) ? id : null;
    if (!trying) changeLook(car, { [spot]: id });
    refresh();
  };
  return button;
}

/** Name, rarity and the ways to get the sticker that is being tried on. */
function offer(car: string, refresh: () => void): void {
  const card = el('#info');
  const sticker = trying ? stickerOf(trying) : undefined;
  if (!sticker) {
    card.replaceChildren();
    return;
  }
  const { id, name, tier, price } = sticker;
  const got = (): void => {
    sound('buy');
    trying = null;
    changeLook(car, { [spot]: id });
    refresh();
  };
  const head = `<h2 class="card-title">${language() === 'en' ? name : t('Sticker')}</h2><p class="tier" style="--tier:${TIERS[tier].color}">${t(TIERS[tier].name)}</p>`;
  const buy = (): void => void (buySticker(id, price) && got());
  if (tier !== 0 || !platform.videos()) return offerFor(card, head, price, t('BUY'), buy, refresh);
  card.innerHTML = `${head}<div class="offer"></div>`;
  (card.lastElementChild as HTMLElement).append(watchButton(t('WATCH'), 'short', { sticker: id }, refresh, got), payButton(`${t('BUY')}<i class="coin"></i>${price}`, 'short', coins() >= price, buy));
}

/** Whoever has caught the golden animal of this town can send it off the roof and call it back. */
function riderSwitch(car: string, refresh: () => void): void {
  const button = el('#rider');
  const town = townNow();
  button.classList.toggle('hidden', !isCaught(car, town));
  button.classList.toggle('off', !rides(car, town));
  button.innerHTML = iconImage(LOOKS[animalOf(town)].icon);
  button.onclick = () => {
    letRide(car, town, !rides(car, town));
    sound('put');
    refresh();
  };
}

/** Draws what is around the shelf of the STYLE tab, and with stickers on it the packs and the card of the one that is being tried on. */
export function fillWardrobe(car: string, refresh: () => void): void {
  riderSwitch(car, refresh);
  document.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) => b.classList.toggle('active', b.dataset.kind === kind));
  el('.spots').classList.toggle('hidden', kind !== 'stickers');
  if (kind === 'stickers') packStrip(refresh);
  else el('#shelves').replaceChildren();
  offer(car, refresh);
}

/** The pictures of the chosen pack: what the player has comes first. */
export function stickerOptions(car: string, refresh: () => void): HTMLElement[] {
  const all = pack === MINE ? ownedStickers() : (PACKS.find(({ id }) => id === pack)?.stickers ?? []).map(([id]) => id);
  const ids = [...all.filter(owns), ...all.filter((id) => !owns(id))].filter((id) => stickerOf(id));
  return [option(null, car, refresh), ...ids.map((id) => option(id, car, refresh))];
}

export function bindShop(refresh: () => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) => {
    b.prepend(picture(tabToy(b.dataset.kind as Kind, '')));
    b.onclick = () => {
      kind = b.dataset.kind as Kind;
      trying = null;
      refresh();
    };
  });
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => (b.onclick = () => {
    spot = b.dataset.spot as Spot;
    trying = null;
    refresh();
  }));
  // A mouse wheel moves the strip of packs sideways.
  el('#shelves').addEventListener('wheel', (e) => {
    el('#shelves').scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
}
