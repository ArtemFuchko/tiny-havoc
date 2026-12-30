import { t, type Text } from '../i18n';
import { el } from './dom';
import type { CarSpec } from '../vehicles/specs';
import { iconImage, type IconId } from './skins/icons';

// The card behind the (i): how to drive and what wins a race. Buttons themselves carry no names of keys.
// Attack and super wear the pictures that are on the buttons of the chosen car.
const rulesOf = ({ action, super: big }: CarSpec): readonly (readonly [icon: IconId, text: Text])[] => [
  [action, '<b>Attack</b> costs a charge. Gold crates bring new ones.'],
  [big, '<b>Super</b> fills up by itself, faster for the last places.'],
  ['shield', '<b>Blue crates</b> give a shield, it stops one attack.'],
  ['cup5', '<b>First places</b> bring cups, stars and surprise boxes.'],
];

export function bindHelp(car: () => CarSpec): void {
  const open = (yes: boolean) => (): void => {
    if (yes) el('#help-rules').innerHTML = rulesOf(car()).map(([icon, text]) => `<li>${iconImage(icon)}<span>${t(text)}</span></li>`).join('');
    el('#help').classList.toggle('hidden', !yes);
  };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-open-help]')) button.onclick = open(true);
  el('#help-done').onclick = open(false);
}
