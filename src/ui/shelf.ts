// A shelf that scrolls sideways and lets its cards be pulled out. Whatever goes up or leaves the shelf is pulled, the rest scrolls, a tap stays a click.
const TAP = 9; // pixels a finger may slide and still tap
const ABOVE = 44; // pixels: a thing hangs over the finger that carries it, otherwise nobody sees it
const GLIDE = 300; // milliseconds in which a pushed shelf comes to rest

export interface Pull {
  take: (card: HTMLElement, x: number, y: number) => void;
  move: (x: number, y: number) => void;
  /** The card was dropped on the shelf again. */
  back: () => void;
}

export function bindShelf(shelf: HTMLElement, on: Pull): void {
  let hold: { card: HTMLElement | null; id: number; x: number; y: number; at: number; time: number } | null = null;
  let mode: 'wait' | 'scroll' | 'pull' = 'wait';
  let speed = 0; // pixels per millisecond

  const over = (e: PointerEvent): [number, number] => [e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : ABOVE)];
  const inside = (e: PointerEvent): boolean => e.clientY > shelf.getBoundingClientRect().top;
  const glide = (before: number) => (now: number): void => {
    if (hold || Math.abs(speed) < 0.02) return;
    shelf.scrollLeft -= speed * (now - before);
    speed *= Math.exp((before - now) / GLIDE);
    requestAnimationFrame(glide(now));
  };

  shelf.addEventListener('pointerdown', (e) => {
    if (e.button || hold) return;
    [mode, speed] = ['wait', 0];
    hold = { card: (e.target as HTMLElement).closest<HTMLElement>('button'), id: e.pointerId, x: e.clientX, y: e.clientY, at: e.clientX, time: e.timeStamp };
  });
  addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return;
    if (mode === 'pull') return on.move(...over(e));
    const [dx, dy] = [e.clientX - hold.x, e.clientY - hold.y];
    if (Math.hypot(dx, dy) < TAP) return;
    if (hold.card && (!inside(e) || (mode === 'wait' && -dy > Math.abs(dx) * 0.6))) {
      mode = 'pull';
      return on.take(hold.card, ...over(e));
    }
    mode = 'scroll';
    const step = e.clientX - hold.at;
    speed = speed * 0.6 + (step / Math.max(1, e.timeStamp - hold.time)) * 0.4;
    shelf.scrollLeft -= step;
    [hold.at, hold.time] = [e.clientX, e.timeStamp];
  });
  const lift = (e: PointerEvent): void => {
    if (!hold || e.pointerId !== hold.id) return;
    hold = null;
    if (mode === 'pull' && inside(e) && shelf.contains(document.elementFromPoint(e.clientX, e.clientY))) on.back();
    if (mode === 'scroll') requestAnimationFrame(glide(performance.now()));
  };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  shelf.addEventListener('click', (e) => {
    if (mode !== 'wait') e.stopPropagation(); // it was carried, not tapped
    mode = 'wait';
  }, { capture: true });
  shelf.addEventListener('wheel', (e) => void (shelf.scrollLeft += e.deltaY + e.deltaX), { passive: true });
}
