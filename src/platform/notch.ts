// The notch of a phone. A page may reach under it, then `env(safe-area-inset-*)` tells how far everything has to stay away from the edge.
// After a turn of the phone some browsers keep the page beside the notch and still name that distance: then the whole game would move aside twice.
const BAR = 60; // points of the screen: more than this and the notch is not lost to a bar of the browser alone
const USUAL = '16px';

function insets(): number {
  const probe = document.createElement('i');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)';
  document.body.append(probe);
  const { paddingLeft, paddingRight } = getComputedStyle(probe);
  probe.remove();
  return Math.max(parseFloat(paddingLeft) || 0, parseFloat(paddingRight) || 0);
}

/** Is the page already so much narrower than the screen that the notch is not over it? */
export const besideNotch = (inset: number, wide: number, screenWide: number): boolean => inset > 0 && screenWide - wide >= inset + BAR;

let asked = 0;
/** Lets the browser lay the page out anew, once after every turn of the phone. */
function askAgain(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name=viewport]');
  if (!meta || performance.now() - asked < 3000) return;
  asked = performance.now();
  const { content } = meta;
  meta.content = content.replace(',viewport-fit=cover', '');
  requestAnimationFrame(() => (meta.content = content));
}

export function watchNotch(): void {
  const measure = (): void => {
    const lying = innerWidth > innerHeight;
    const wide = lying ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    const twice = lying && besideNotch(insets(), innerWidth, wide);
    if (twice) document.documentElement.style.setProperty('--safe-x', USUAL);
    else document.documentElement.style.removeProperty('--safe-x');
    if (twice) askAgain();
  };
  addEventListener('resize', measure);
  measure();
}
