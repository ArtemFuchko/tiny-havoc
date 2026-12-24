// Keyboard codes (KeyW, Space...) and on-screen buttons (up, fire...) share one map.
export const keys: Record<string, boolean> = {};

export const input = {
  turn: (): number => (keys.ArrowLeft || keys.KeyA || keys.left ? -1 : 0) + (keys.ArrowRight || keys.KeyD || keys.right ? 1 : 0),
  throttle: (): number => (keys.ArrowUp || keys.KeyW || keys.up ? 1 : 0) - (keys.ArrowDown || keys.KeyS || keys.down ? 1 : 0),
  fire: (): boolean => Boolean(keys.Space || keys.fire),
  boost: (): boolean => Boolean(keys.ShiftLeft || keys.ShiftRight || keys.boost),
  /** true once per press */
  takePickup: (): boolean => {
    const v = Boolean(keys.KeyE);
    keys.KeyE = false;
    return v;
  },
};

export function bindInput(): void {
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });
  document.querySelectorAll<HTMLButtonElement>('#mobile button').forEach((b) => {
    const k = b.dataset.key ?? '';
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      keys[k] = true;
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => (keys[k] = false));
  });
}
