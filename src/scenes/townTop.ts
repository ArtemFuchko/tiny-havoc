import { sound } from '../audio/sounds';
import { coins } from '../garage/profile';
import { t } from '../i18n';
import { HITS, STAGES, TOP_PRICE, buyTop, hasTop, hitsOf, stageOf, switchTop, topOpen, topStands } from '../town/plots';
import { topOf } from '../town/tops';
import { party } from '../town/town';
import { named, option } from '../ui/option';
import { iconImage } from '../ui/skins/icons';
import { picture, townThumb } from '../ui/thumbs';
import { offerFor, payButton } from './offer';

// The weapon of a car for the roof of its garage: its card on the shelf and what the card on the right says about it.
export const topForSale = (name: string): boolean => topOpen(name) && !hasTop(name) && stageOf(name) === STAGES.length;

/** The weapon for the roof: how many hits are missing, then its price, then a switch. */
export function topCard(info: HTMLElement, car: string, draw: () => void): void {
  const { name } = topOf(car);
  const head = (text: string): string => `<h2 class="card-title">${t(name)}</h2><p class="about">${text}</p>`;
  const roof = stageOf(car) === STAGES.length;
  if (!topOpen(car)) {
    info.innerHTML = `${head(t('Hit rivals {all} times with {car}, then you can buy it: {n} of {all}.', { all: HITS, car, n: hitsOf(car) }))}<div class="hits-way"><i style="width:${(hitsOf(car) / HITS) * 100}%"></i></div>`;
  } else if (!roof) info.innerHTML = head(t('Your hits have opened it. Now it needs a roof to stand on.'));
  else if (!hasTop(car)) {
    offerFor(info, head(t('Your hits have opened it. Put it on your roof!')), TOP_PRICE, t('BUY'), () => {
      if (!buyTop(car)) return;
      sound('buy');
      party({ step: 'top' });
      draw();
    }, draw);
    info.querySelector('.offer .plate')?.classList.add('main');
  } else {
    info.innerHTML = `${head(t(topStands(car) ? 'It stands on your roof.' : 'It waits in the garage.'))}<div class="offer"></div>`;
    info.lastElementChild?.append(payButton(t(topStands(car) ? 'TAKE DOWN' : 'PUT UP'), 'mid', true, () => {
      switchTop(car);
      sound('put');
      draw();
    }));
  }
}

/** The weapon of the car for the roof, first among its own things. */
export function topOption(car: string, chosen: boolean, pick: () => void): HTMLElement {
  const { id, name } = topOf(car);
  const button = option(t(name), chosen, '#ffd98a', pick, `town-thing top ${hasTop(car) ? 'owned' : topOpen(car) ? '' : 'locked'}`);
  button.append(picture(townThumb(id)), Object.assign(named(''), { className: 'price', innerHTML: hasTop(car) ? t('ROOF') : topOpen(car) ? String(TOP_PRICE) : `${iconImage('medal_target')}${hitsOf(car)}/${HITS}` }));
  button.classList.toggle('affordable', topForSale(car) && TOP_PRICE <= coins());
  return button;
}
