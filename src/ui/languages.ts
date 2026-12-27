import { chooseLanguage, language, LANGS, type Lang } from '../i18n';
import { el } from './dom';

// The card with all languages, every one in its own words. The game takes the one of the device by itself, here the player can take another.
export function bindLanguages(): void {
  const [screen, opener] = [el('#languages'), el('#open-languages')];
  const open = (yes: boolean) => (): void => void screen.classList.toggle('hidden', !yes);
  opener.textContent = LANGS[language()];
  opener.onclick = open(true);
  el('#languages-done').onclick = open(false);
  el('#language-list').replaceChildren(...(Object.entries(LANGS) as [Lang, string][]).map(([code, name]) => {
    const button = Object.assign(document.createElement('button'), { className: `plate short${code === language() ? ' active' : ''}`, textContent: name });
    button.dataset.lang = code;
    button.lang = code;
    button.setAttribute('aria-pressed', String(code === language()));
    button.onclick = code === language() ? open(false) : () => chooseLanguage(code);
    return button;
  }));
}
