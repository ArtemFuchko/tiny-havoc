import { sound } from '../audio/sounds';
import { coins } from '../garage/profile';
import { t } from '../i18n';
import type { Shop } from '../town/shops';
import { hasStars, isOpen, openShop, shopsHere, takeStars } from '../town/shops';
import { celebrateAt } from '../town/town';
import { el } from '../ui/dom';
import { iconImage } from '../ui/skins/icons';
import { picture, townThumb } from '../ui/thumbs';
import { offerFor } from './offer';

// The shops at the square while the whole town is in sight: a sign over every one that is for sale or has stars waiting, and the card of a shop.
let chosen: Shop | null = null;

/** Something can be opened or taken there. */
export const shopsCall = (): boolean => shopsHere().some((shop) => hasStars(shop) || (!isOpen(shop) && shop.price <= coins()));
export const closeShopCard = (): void => {
  chosen = null;
  el('#overlay').classList.remove('shopping');
};

function drawShopCard(redraw: () => void): void {
  const shop = chosen;
  el('#overlay').classList.toggle('shopping', !!shop);
  if (!shop) return;
  const info = el('#info');
  offerFor(info, `<h2 class="card-title">${t(shop.name)}</h2><p class="about">${t('Open it once, and every day {n} stars wait for you here.', { n: shop.daily })}</p>`, shop.price, t('OPEN'), () => {
    if (!openShop(shop)) return;
    closeShopCard();
    sound('buy');
    setTimeout(() => sound('ready'), 260);
    celebrateAt(shop.x, shop.z);
    redraw();
  }, () => drawShopCard(redraw));
  info.querySelector('.offer .plate')?.classList.add('main');
}

/** Signs for `signs`, with the place they hang over. */
export function shopSigns(redraw: () => void): { sign: HTMLButtonElement; x: number; z: number }[] {
  return shopsHere().flatMap((shop) => {
    const [stars, open] = [hasStars(shop), isOpen(shop)];
    if (open && !stars) return [];
    const sign = document.createElement('button');
    sign.className = `sign shop${stars ? ' stars' : ''}${!open && shop.price <= coins() ? ' affordable' : ''}`;
    sign.dataset.shop = shop.id;
    sign.setAttribute('aria-label', t(shop.name));
    sign.innerHTML = `<b>${iconImage('coin')}${stars ? `+${shop.daily}` : shop.price}</b>`;
    if (!open) sign.prepend(picture(townThumb(shop.id)));
    sign.onclick = () => {
      if (stars) {
        takeStars(shop);
        sound('ready');
        celebrateAt(shop.x, shop.z);
        return redraw();
      }
      chosen = chosen === shop ? null : shop;
      drawShopCard(redraw);
    };
    return [{ sign, x: shop.x, z: shop.z }];
  });
}
