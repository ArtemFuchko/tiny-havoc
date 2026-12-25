import { isMuted, toggleMute } from '../audio/sounds';
import { quality, setQuality } from '../core/quality';

// Sound and graphics switches. The same pair stands in the menu and on the pause screen.
const all = (setting: string): HTMLButtonElement[] => [...document.querySelectorAll<HTMLButtonElement>(`[data-setting=${setting}]`)];

function show(): void {
  document.body.classList.toggle('muted', isMuted());
  for (const button of all('sound')) button.setAttribute('aria-pressed', String(!isMuted()));
  for (const button of all('quality')) button.innerHTML = `<small>GRAPHICS</small>${quality().toUpperCase()}`;
}

export function bindSettings(): void {
  for (const button of all('sound')) button.onclick = () => {
    toggleMute();
    show();
  };
  for (const button of all('quality')) button.onclick = () => {
    setQuality(quality() === 'auto' ? 'high' : 'auto');
    show();
  };
  show();
}
