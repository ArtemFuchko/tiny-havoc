import { t, type Text } from '../i18n';
import { el } from './dom';
import { iconImage, type IconId } from './skins/icons';

// The card behind the (i): how to drive and what wins a race. Buttons themselves carry no names of keys.
const RULES: readonly (readonly [icon: IconId, text: Text])[] = [
  ['rocket', '<b>Attack</b> costs a charge. Gold crates bring new ones.'],
  ['airstrike', '<b>Super</b> fills up by itself, faster for the last places.'],
  ['shield', '<b>Blue crates</b> give a shield, it stops one attack.'],
  ['cup5', '<b>First places</b> bring cups, stars and surprise boxes.'],
];

export function bindHelp(): void {
  el('#help-rules').innerHTML = RULES.map(([icon, text]) => `<li>${iconImage(icon)}<span>${t(text)}</span></li>`).join('');
  const open = (yes: boolean) => (): void => void el('#help').classList.toggle('hidden', !yes);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-open-help]')) button.onclick = open(true);
  el('#help-done').onclick = open(false);
}
