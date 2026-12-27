import { t } from '../i18n';
import type { ActionId, CarSpec, SuperId } from '../vehicles/specs';
import { ABILITY_INFO } from './abilityInfo';
import { iconImage } from './skins/icons';
import { pips } from './tags';

// The card on the right side of the menu, like the back of a toy box.
const title = (text: string): string => `<h2 class="card-title">${text}</h2>`;

/** Speed, armor and both buttons of a car, with the nuts of its garage and its cups. */
export function carCard({ name, speed, armor, action, super: ultimate }: CarSpec, nuts = '', cups = ''): string {
  const row = (kind: string, id: ActionId | SuperId): string =>
    `<div class="ability-row">${iconImage(id)}<p><b>${t(ABILITY_INFO[id].title)}</b><i>${kind}</i><span>${t(ABILITY_INFO[id].hint)}</span></p></div>`;
  return `${title(`${name} ${nuts}`)}<div class="numbers"><span>${t('SPEED')} <b>${Math.round(speed)}</b></span><span>${t('ARMOR')} <span class="shields">${pips(armor, 4)}</span></span><span class="cups-of">${cups}</span></div>${row(t('ACTION'), action)}${row(t('SUPER'), ultimate)}`;
}
