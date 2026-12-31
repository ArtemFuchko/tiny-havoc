import { isMuted, toggleMute } from '../audio/mixer';
import { quality, setQuality, type Quality } from '../core/quality';
import { buttonLayout, rememberLayout, type Layout } from '../garage/profile';
import { nickNow, rename } from '../garage/nick';
import { cleanName, NAME } from '../modes/duel';
import { hasAccounts } from '../platform/share';
import { el } from './dom';
import { iconImage } from './skins/icons';

// Sound has its own button in the menu and on the pause screen, everything else is on the settings card.
const all = (selector: string): HTMLButtonElement[] => [...document.querySelectorAll<HTMLButtonElement>(selector)];

function show(): void {
  document.body.classList.toggle('muted', isMuted());
  for (const button of all('[data-setting=sound]')) button.setAttribute('aria-pressed', String(!isMuted()));
  const mark = (button: HTMLButtonElement, on: boolean): void => {
    button.classList.toggle('active', on);
    button.setAttribute('aria-pressed', String(on));
  };
  for (const button of all('[data-quality]')) mark(button, button.dataset.quality === quality());
  for (const button of all('[data-layout]')) mark(button, button.dataset.layout === buttonLayout());
}

/** SPLIT: one arrow under each thumb. LEFT: both arrows on the left, both attacks on the right. */
function placeButtons(): void {
  const [left, right] = [el('.left-hand'), el('.right-hand')];
  const [arrow, action, ultimate] = [el('[data-key=right]'), el('#action-button'), el('#super-button')];
  if (buttonLayout() === 'left') {
    left.append(arrow);
    right.append(ultimate, action);
  } else {
    left.append(ultimate);
    right.append(action, arrow);
  }
}

/** An empty field brings back the name that the game has made. */
function bindName(): void {
  const field = el<HTMLInputElement>('#nick input');
  el('#nick').classList.toggle('hidden', hasAccounts);
  field.maxLength = NAME;
  field.value = nickNow();
  field.onfocus = () => field.select();
  field.onchange = () => {
    rename(cleanName(field.value));
    field.value = nickNow();
  };
  field.addEventListener('keydown', (e) => {
    e.stopPropagation(); // letters must not steer
    if (e.key === 'Enter') field.blur();
  });
}

export function bindSettings(): void {
  bindName();
  for (const button of all('[data-setting=sound]')) button.onclick = () => {
    toggleMute();
    show();
  };
  for (const button of all('[data-quality]')) button.onclick = () => {
    setQuality(button.dataset.quality as Quality);
    show();
  };
  for (const button of all('[data-layout]')) {
    const layout = button.dataset.layout as Layout;
    button.innerHTML = iconImage(layout);
    button.onclick = () => {
      rememberLayout(layout);
      placeButtons();
      show();
    };
  }
  const open = (yes: boolean) => (): void => {
    if (yes) el<HTMLInputElement>('#nick input').value = nickNow(); // it may have been changed on the way to a friend
    el('#settings').classList.toggle('hidden', !yes);
  };
  for (const button of all('[data-open-settings]')) button.onclick = open(true);
  el('#settings-done').onclick = open(false);
  placeButtons();
  show();
}
