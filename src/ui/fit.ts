// Words are longer in some languages than in others. Letters that do not fit on their button get smaller until they do, and large again when the word changes.
/** What is fitted: the button, the words on it, and how much of its width belongs to them. Plates have round ends, a label under a picture may be wider than it, a sign for a video needs room. */
const PLACES: readonly (readonly [button: string, words: string, share: number])[] = [['.plate', '', 0.72], ['[data-tab]', 'span', 1.2], ['.mode', 'b', 1.28], ['.option:has(.video)', 'b', 0.72], ['.option', 'b', 0.94], ['[data-open=hall] #track', 'b', 0.55]];
const BUTTONS = PLACES.map(([button]) => button).join();

function fit(button: HTMLElement): void {
  const [, inside, share] = PLACES.find(([selector]) => button.matches(selector)) ?? ['', '', 1];
  button.style.removeProperty('--fit');
  const words = (inside && button.querySelector(inside)) || button;
  const range = document.createRange();
  range.selectNodeContents(words);
  const [width, room] = [range.getBoundingClientRect().width, button.getBoundingClientRect().width * share];
  if (room && width > room) button.style.setProperty('--fit', String(Math.floor((room / width) * 100) / 100)); // the letters take `--fit` into their size
}

/** Words side by side in a row that is too narrow for them: all get smaller together. */
export function fitRow(row: HTMLElement): void {
  for (let share = 1; share > 0.7; share -= 0.03) {
    row.style.setProperty('--fit', share.toFixed(2));
    if (row.scrollWidth <= row.clientWidth) return;
  }
}

/** A button that is hidden has no width, so each is measured when it appears and when its words change. */
export function fitWords(): void {
  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => fit(target as HTMLElement)));
  const watch = (root: ParentNode): void => root.querySelectorAll<HTMLElement>(BUTTONS).forEach((button) => sizes.observe(button));
  watch(document);
  new MutationObserver((changes) => {
    for (const { target, addedNodes } of changes) {
      const button = target instanceof Element ? target.closest<HTMLElement>(BUTTONS) : null;
      if (button) fit(button);
      else for (const node of addedNodes) if (node instanceof HTMLElement) {
        if (node.matches(BUTTONS)) sizes.observe(node);
        else if (node.childElementCount) watch(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

const TIGHT = 3; // steps from an airy card to the tightest one, in `menu.css`
/** The card on the right ends above the large button below it, also on a low screen with the bars of a browser. */
export function fitCard(): void {
  const [card, button] = [document.querySelector<HTMLElement>('#info'), document.querySelector<HTMLElement>('#start')];
  if (!card || !button) return;
  const squeeze = (): void => {
    const floor = button.offsetParent ? button.offsetTop : window.innerHeight;
    for (let step = 0; step <= TIGHT; step++) {
      card.dataset.tight = String(step);
      if (card.offsetTop + card.offsetHeight + 6 <= floor) return; // 6 is its shadow
    }
  };
  new MutationObserver(squeeze).observe(card, { childList: true });
  window.addEventListener('resize', squeeze);
  void document.fonts.ready.then(squeeze);
}
