import { buySticker, changeLook, coins, earnSticker, lookOf, ownedStickers, owns, videoWait, type Look, type Spot } from '../garage/profile';
import { PACKS } from '../garage/packs';
import { TIERS, stickerOf, stickerThumb, type StickerId } from '../garage/stickers';
import { platform } from '../platform';
import { el } from '../ui/dom';

// The sticker tab of the menu: packs, pictures, trying a sticker on and paying for it.
const MINE = 'mine';
let spot: Spot = 'hood';
let pack = PACKS[0]?.id ?? MINE;
let trying: StickerId | null = null; // on the car, but not paid for
let busy = false; // a video is playing

export const shopSpot = (): Spot => spot;
export const stopTrying = (): void => void (trying = null);

/** What the car wears in the menu: its own look plus the sticker that is being tried on. */
export const wearing = (car: string): Look => (trying ? { ...lookOf(car), [spot]: trying } : lookOf(car));

function packStrip(refresh: () => void): void {
  const strip = el('#packs');
  const chip = (id: string, name: string, color: string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.textContent = name;
    button.style.setProperty('--paint', color);
    button.classList.toggle('active', id === pack);
    button.onclick = () => {
      pack = id;
      refresh();
    };
    return button;
  };
  const kept = strip.scrollLeft;
  strip.replaceChildren(chip(MINE, `MY STICKERS ${ownedStickers().length}`, '#ffffff'), ...PACKS.map(({ id, name, color }) => chip(id, name, color)));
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
  if (!sticker || !id) button.textContent = 'NONE';
  else {
    button.style.setProperty('--tier', TIERS[sticker.tier].color);
    button.append(stickerThumb(id));
    if (!paid) {
      const tag = document.createElement('b');
      tag.className = sticker.tier === 0 ? 'video' : 'price';
      tag.textContent = sticker.tier === 0 ? 'FREE' : String(sticker.price);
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
    trying = null;
    changeLook(car, { [spot]: id });
    refresh();
  };
  const button = (text: string, able: boolean, onPress: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.className = `plate ${tier === 0 ? 'short' : 'mid'}`; // two buttons stand beside each other for a video sticker
    b.innerHTML = `<span>${text}</span>`;
    b.disabled = !able;
    b.onclick = onPress;
    return b;
  };
  card.innerHTML = `<h2 class="card-title">${name}</h2><p class="tier" style="--tier:${TIERS[tier].color}">${TIERS[tier].name}</p><div class="offer"></div>`;
  const row = card.lastElementChild as HTMLElement;
  if (tier === 0) {
    const wait = videoWait();
    row.append(button(`<i class="play"></i>${wait ? `${Math.ceil(wait / 60)} MIN` : 'WATCH'}`, !wait && !busy, () => {
      busy = true;
      refresh();
      void platform.rewardedAd().then((watched) => {
        busy = false;
        if (!watched) return refresh();
        earnSticker(id);
        got();
      });
    }));
  }
  const missing = price - coins();
  row.append(button(missing > 0 ? `<i class="coin"></i>${missing} MORE` : `BUY<i class="coin"></i>${price}`, missing <= 0 && !busy, () => buySticker(id, price) && got()));
}

/** Draws the tab and returns the pictures of the chosen pack. */
export function stickerOptions(car: string, refresh: () => void): HTMLElement[] {
  packStrip(refresh);
  offer(car, refresh);
  const ids = pack === MINE ? ownedStickers() : (PACKS.find(({ id }) => id === pack)?.stickers ?? []).map(([id]) => id);
  return [option(null, car, refresh), ...ids.filter((id) => stickerOf(id)).map((id) => option(id, car, refresh))];
}

export function bindShop(refresh: () => void): void {
  document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach((b) => (b.onclick = () => {
    spot = b.dataset.spot as Spot;
    trying = null;
    refresh();
  }));
  // A mouse wheel moves the strip of packs sideways.
  el('#packs').addEventListener('wheel', (e) => {
    el('#packs').scrollLeft += e.deltaY + e.deltaX;
    e.preventDefault();
  }, { passive: false });
}
