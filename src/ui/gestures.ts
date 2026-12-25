/** What a finger or a mouse does on the picture. Places are pixels of the page. */
export interface Gestures {
  down: (x: number, y: number) => void;
  move: (x: number, y: number, dx: number, dy: number) => void;
  up: () => void;
  tap: (x: number, y: number) => void;
  /** A second finger came: whatever the first one began does not count. */
  cancel: () => void;
  /** Two fingers, the wheel or the right button: slides the view and brings it closer around a place. */
  view: (dx: number, dy: number, closer: number, x: number, y: number) => void;
}

const TAP = 9; // pixels a finger may slide and still tap

export function bindGestures(target: HTMLElement, active: () => boolean, on: Gestures): void {
  const fingers = new Map<number, { x: number; y: number }>();
  let start: { x: number; y: number } | null = null; // of a single finger that has not moved far yet
  let single = false;
  const middle = (): { x: number; y: number; wide: number } => {
    const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, wide: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  target.addEventListener('pointerdown', (e) => {
    if (!active()) return;
    target.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 1 && !e.button) {
      [start, single] = [{ x: e.clientX, y: e.clientY }, true];
      on.down(e.clientX, e.clientY);
    } else if (single) {
      single = false;
      on.cancel();
    }
  });
  target.addEventListener('pointermove', (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger || !active()) return;
    const before = fingers.size === 2 ? middle() : null;
    const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y];
    Object.assign(finger, { x: e.clientX, y: e.clientY });
    if (before) {
      const now = middle();
      on.view(now.x - before.x, now.y - before.y, now.wide / (before.wide || 1), now.x, now.y);
    } else if (!single && fingers.size === 1 && e.pointerType === 'mouse') on.view(dx, dy, 1, e.clientX, e.clientY);
    else if (single) {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP) start = null;
      on.move(e.clientX, e.clientY, dx, dy);
    }
  });
  const lift = (e: PointerEvent): void => {
    if (!fingers.delete(e.pointerId) || !single) return;
    single = false;
    if (start && e.type === 'pointerup') on.tap(e.clientX, e.clientY);
    else on.up();
  };
  target.addEventListener('pointerup', lift);
  target.addEventListener('pointercancel', lift);
  target.addEventListener('contextmenu', (e) => active() && e.preventDefault());
  target.addEventListener('wheel', (e) => {
    if (active()) on.view(0, 0, Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
  }, { passive: true });
}
