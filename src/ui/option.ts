/** One card on a shelf of the menu. */
export function option(label: string, active: boolean, paint: string, onPick: () => void, className = ''): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = `option ${className}`;
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', label);
  button.style.setProperty('--paint', paint);
  button.onclick = onPick;
  return button;
}

export const named = (text: string): HTMLElement => Object.assign(document.createElement('b'), { textContent: text });
